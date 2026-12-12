import { afterAll, beforeAll, expect, test } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { speakMath } from "./math";

beforeAll(() => GlobalRegistrator.register());
afterAll(() => GlobalRegistrator.unregister());

const say = (mathml: string) => {
  document.body.innerHTML = `<math>${mathml}</math>`;
  return speakMath(document.querySelector("math")!);
};

test("speakMath reads MathML as English", () => {
  // x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}, as KaTeX writes it
  expect(
    say(`<semantics><mrow><mi>x</mi><mo>=</mo><mfrac><mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><mrow>
      <msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow></msqrt></mrow>
      <mrow><mn>2</mn><mi>a</mi></mrow></mfrac></mrow><annotation encoding="application/x-tex">x</annotation></semantics>`),
  ).toBe("x equals the fraction minus b plus or minus the square root of b squared minus 4 a c, over 2 a");
  expect(say(`<msubsup><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></msubsup><msub><mi>x</mi><mi>i</mi></msub>`))
    .toBe("the sum from i equals 1 to n of x sub i");
  expect(say(`<munder><mo>lim</mo><mrow><mi>x</mi><mo>→</mo><mn>0</mn></mrow></munder><mfrac><mrow><mi>sin</mi><mi>x</mi></mrow><mi>x</mi></mfrac>`))
    .toBe("the limit as x approaches 0 of the fraction sine x, over x");
  expect(say(`<mo>(</mo><mi>a</mi><mo>+</mo><mi>b</mi><msup><mo>)</mo><mi>n</mi></msup>`)).toBe("a plus b, all to the power of n");
  expect(say(`<msup><mi>e</mi><mrow><mi>i</mi><mi>π</mi></mrow></msup><mo>+</mo><mn>1</mn>`)).toBe("e to the power of i pi, plus 1");
  // KaTeX writes | as U+2223, which is also "divides"
  expect(say(`<mi>∣</mi><mi>x</mi><mi>∣</mi><mo>+</mo><mn>1</mn>`)).toBe("the absolute value of x, plus 1");
  expect(say(`<mi>∣</mi><mi>x</mi><msup><mi>∣</mi><mn>2</mn></msup>`)).toBe("the absolute value of x, all squared");
  expect(say(`<mo>∥</mo><mi>v</mi><mo>∥</mo>`)).toBe("the norm of v");
  expect(say(`<mover><mi>v</mi><mo>→</mo></mover>`)).toBe("vector v");
});
