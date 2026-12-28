# Bilingual catalogue · One record, two languages

[Interactive example](https://ygu62e328.github.io/ai-portfolio/#catalogue) · [Content model](../docs/catalogue.mjs) · [Tests](../tests/examples.test.mjs)

I led a bilingual front-end rebuild using AI-assisted development. The design problem was easy to overlook. If an editor changes a specification in one language, how does the other page stay correct?

I separated shared facts from language-specific text. A product has one identifier and one set of measurements. The English and Chinese views provide their own names, descriptions and labels. I kept the review step separate from publishing so someone could inspect the result before it went live.

### Try the review flow

Select **Floor**, then **EN ⇄ 中文**. The title changes from “Floor light” to “落地灯”. The height stays at 138 cm and the power stays at 12 W. The preview function also checks both languages for missing text before returning either view.

### Trade-off

Sharing numbers prevents one class of translation error. It also means a wrong number can appear everywhere at once. The tests check consistency and valid ranges. A reviewer still has to verify the source value and the translation.

This public reconstruction uses fictional lamps, newly drawn diagrams and a simplified in-browser data model. AI assisted the development process. The demo uses ordinary JavaScript and makes no model calls.
