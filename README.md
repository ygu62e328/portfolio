# Elena Gu · Applied AI & product design

I build tools for reviewing motion, editing Mandarin interviews and publishing bilingual websites. I’m especially interested in the moment someone has to decide whether to trust a result.

**[Try all three demos](https://ygu62e328.github.io/ai-portfolio/)**

| Work | Try it in the browser | Code and decisions |
| --- | --- | --- |
| **Steady** · Computer vision | [Break an elbow trace](https://ygu62e328.github.io/ai-portfolio/#steady) and see why a measurement disappears. | [Pose estimation and validation](steady/) |
| **Mandarin captions** · Speech recognition | [Change a word](https://ygu62e328.github.io/ai-portfolio/#captions) and inspect the timestamp check. | [Local transcription and alignment](captions/) |
| **Bilingual catalogue** · AI-assisted development | [Switch languages](https://ygu62e328.github.io/ai-portfolio/#catalogue) while keeping one product selected. | [Content model and preview](catalogue/) |

[![Steady’s interactive chart compares a curved elbow path to the straight line between its endpoints.](preview.png)](https://ygu62e328.github.io/ai-portfolio/#steady)

### What the examples cover

These are small working adaptations of my projects. The browser runs the measurement, alignment checks and preview logic on synthetic inputs. No account, API key or upload is required. The Python examples show selected parts of the original local inference workflows. The model weights, recordings and production content are excluded.

### Run locally

Use Node.js 22+ for the [tests](tests/examples.test.mjs) and Python 3 to serve the demos.

```sh
git clone https://github.com/ygu62e328/ai-portfolio.git
cd ai-portfolio
node --test tests/*.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The tests cover data gaps, camera cuts, token mismatches, overlapping timestamps and consistency across languages.
