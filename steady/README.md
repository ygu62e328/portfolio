# Steady · Reviewing movement in archery footage

[Interactive example](https://ygu62e328.github.io/ai-portfolio/#steady) · [Pose code](pose.py) · [Motion metrics](../docs/steady.mjs)

I wanted to compare repeated movements in my training videos. A smooth line on top of a video looked convincing even when the tracker was following the wrong point. I needed a way to inspect the evidence behind each measurement.

### From video to a trace

1. **Choose a subject.** A local YOLOX detector finds people. The first crop favors a large, central subject. After that, overlap with the previous box helps avoid switching to a bystander.
2. **Locate joints.** RTMPose-L estimates 17 landmarks. I keep the shoulders, elbows, wrists and hips. The application separates camera cuts before comparing repetitions.
3. **Measure a short window.** Subtract shoulder position from elbow position at each sample. Smooth the interior points with a three-sample mean. Divide the distance between endpoints by the length of the smoothed path.
4. **Withhold weak results.** A cut, a missing point, fewer than five samples or displacement under 15% of torso length suppresses this metric. A percentage describes the two-dimensional trace. It cannot tell me the score or the quality of a shot.

In the demo, choose **Curved** to get 83.1% over 37 synthetic samples. Choose **Tracking gap** to remove five observations. The line stops on both sides of the gap.

### What changed between versions

I reviewed three continuous development recordings on an 800 × 450 pixel grid. The continuity check measures how far the middle of three consecutive joint positions falls from the midpoint of its neighbors in low-motion windows.

| Check | Earlier tracker | Revised tracker |
| --- | ---: | ---: |
| 95th percentile midpoint deviation | 0.286 px | 0.135 px |
| Upper-limb positions within 15 px of a visual reference on 36 additional frames | 191 / 212 | 194 / 212 |

The largest improvement was in continuity. On one recording, the hip midpoint still missed the reference tolerance on all four frames in an earlier spot check. That failure is why I keep the original image available for review.

These are historical development checks. One AI reviewer estimated the reference positions without seeing the overlay. The clips also informed development, so the numbers cannot establish accuracy on unseen people. The public tests exercise the measurement rules. They cannot reproduce the private video audit.

### Source notes

[pose.py](pose.py) is an excerpt of the local inference module, covering person selection, crop preparation and coordinate decoding. It uses NumPy, OpenCV and ONNX Runtime with separately provisioned [OpenMMLab models](https://github.com/Tau-J/rtmlib#model-zoo). The full video player and model files are outside this example.
