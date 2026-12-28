"""Local single-person detection and 2D pose estimation with OpenMMLab ONNX models."""
from pathlib import Path
import os

import cv2
import numpy as np
import onnxruntime as ort

MODELS = Path(__file__).resolve().parent / "models"
BODY = slice(5, 13)  # COCO left/right shoulder, elbow, wrist and hip
INPUT_SIZE = (288, 384)
RGB_MEAN = np.array([123.675, 116.28, 103.53], dtype=np.float32)
RGB_STD = np.array([58.395, 57.12, 57.375], dtype=np.float32)


def load_net(name):
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = max(1, min(6, (os.cpu_count() or 2)//2))
    settings.log_severity_level = 3
    settings.enable_mem_pattern = False
    providers = ['CPUExecutionProvider']
    if os.getenv("STEADY_CPU") != "1" and "DmlExecutionProvider" in ort.get_available_providers():
        providers.insert(0, "DmlExecutionProvider")
    return ort.InferenceSession(str(MODELS / (name + ".onnx")), sess_options=settings, providers=providers)


def window_pixels(roi, w, h):
    """Source-pixel bounds of the selected tracking region."""
    x, y, rw, rh = roi or (0, 0, 1, 1)
    return round(x*w), round(y*h), round((x+rw)*w), round((y+rh)*h)


def people(net, frame, region):
    left, top, right, bottom = region
    img = frame[top:bottom, left:right]
    h, w = img.shape[:2]
    scale = 640.0 / max(h, w)
    fitted = cv2.resize(img, (max(1, round(scale*w)), max(1, round(scale*h))))
    inp = np.full((640, 640, 3), 114, np.uint8)
    inp[:fitted.shape[0], :fitted.shape[1]] = fitted
    boxes, _ = net.run(None, {"input": cv2.dnn.blobFromImage(inp)})
    boxes = boxes[0][boxes[0, :, 4] >= .32].copy()
    boxes[:, :4] /= scale
    boxes[:, [0, 2]] = boxes[:, [0, 2]].clip(0, w) + left
    boxes[:, [1, 3]] = boxes[:, [1, 3]].clip(0, h) + top
    return boxes[(boxes[:, 2]-boxes[:, 0] > 16) & (boxes[:, 3]-boxes[:, 1] > 36)]


def prepare_crop(image, box, pad=1.25):
    center = (box[:2]+box[2:4])*.5
    scale = pad * max((box[2]-box[0])/INPUT_SIZE[0], (box[3]-box[1])/INPUT_SIZE[1])
    origin = center - np.array(INPUT_SIZE) * (scale/2)
    transform = np.array([[scale, 0., origin[0]], [0., scale, origin[1]]])
    crop = cv2.warpAffine(image, transform, INPUT_SIZE, flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    return crop, origin, scale


def decode(net, crops):
    images = np.stack(crops)
    tensor = ((images[..., ::-1] - RGB_MEAN)/RGB_STD).transpose(0, 3, 1, 2)
    x, y = net.run(None, {"input": np.ascontiguousarray(tensor)})
    positions = np.stack([x.argmax(2), y.argmax(2)], axis=-1) * .5
    confidence = np.minimum(x.max(2), y.max(2))
    return positions, confidence



def choose_person(boxes, region, last=None):
    """Stay with the same visible subject when bystanders also score highly."""
    if not len(boxes):
        return None
    xy = boxes[:, :2]
    wh = boxes[:, 2:4]-xy
    mid = xy + wh/2
    left, top, right, bottom = region
    offset = (mid-[(left+right)/2, (top+bottom)/2]) / [right-left, bottom-top]
    center_weight = np.exp(-np.sum(offset**2, axis=1)*3)
    score = np.sqrt(wh[:, 0]*wh[:, 1])*boxes[:, 4]*center_weight
    if last is not None:
        overlap = np.minimum(boxes[:, 2:4], last[2:4])-np.maximum(xy, last[:2])
        intersection = np.prod(np.maximum(0., overlap), axis=1)
        iou = intersection/(np.prod(wh, axis=1)+np.prod(last[2:4]-last[:2])-intersection+1e-7)
        score *= .20 + iou
        score[iou<.10] = 0.
    return boxes[score.argmax(), :4] if score.max() > 0 else None
