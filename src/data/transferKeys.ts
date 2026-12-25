/**
 * Server-only transfer verification answer keys.
 * NEVER import this module inside a "use client" component or shared client helper.
 */
export interface ServerTransferKey {
  isCorrect: boolean;
  feedback: string;
}

export const SERVER_TRANSFER_KEYS: Record<string, Record<string, ServerTransferKey>> = {
  "ALG-01": {
    t1: {
      isCorrect: false,
      feedback: "Test a = −3: your expression gives −5, yet √((−5)²) = √25 is non-negative.",
    },
    t2: {
      isCorrect: true,
      feedback: "Exact structural transfer! You protected the principal-root sign across the negative boundary.",
    },
    t3: {
      isCorrect: false,
      feedback: "Test a = −3: a + 2 gives −1, still negative instead of +5.",
    },
  },
  "ALG-02": {
    c1: {
      isCorrect: false,
      feedback: "Check the original denominator at x = −3 before concluding full equality.",
    },
    c2: {
      isCorrect: true,
      feedback: "Exact domain preservation! You caught the shifted removable discontinuity at x = −3.",
    },
    c3: {
      isCorrect: false,
      feedback: "0/0 is an indeterminate form, never equal to 0.",
    },
  },
  "ALG-03": {
    b1: {
      isCorrect: false,
      feedback: "Check both sides of the (a + 5) by (a + 5) square—there are two symmetric strips.",
    },
    b2: {
      isCorrect: true,
      feedback: "Mastery verified! Connecting binomial expansion to area geometry permanently eliminates Freshman's Dream.",
    },
    b3: {
      isCorrect: false,
      feedback: "Test a = 1: (1 + 5)² = 36, while 1² + 25 = 26.",
    },
  },
  "ALG-04": {
    nd1: {
      isCorrect: false,
      feedback: "Check y = 0: −(0 − 7) = +7, not −7.",
    },
    nd2: {
      isCorrect: true,
      feedback: "Sign distribution verified! Both terms inside the parentheses flipped polarity cleanly.",
    },
    nd3: {
      isCorrect: false,
      feedback: "The leading minus must invert 2y as well.",
    },
  },
  "ALG-05": {
    iq1: {
      isCorrect: false,
      feedback: "Check k = −6: −3(−6) = +18, which is greater than 12.",
    },
    iq2: {
      isCorrect: true,
      feedback: "Polarity mastery verified! Dividing by a negative reflects the order relation.",
    },
    iq3: {
      isCorrect: false,
      feedback: "−3(−10) = +30 > 12, violating the original inequality.",
    },
  },
  "CALC-01": {
    lm1: {
      isCorrect: false,
      feedback: "Limits depend strictly on the neighborhood around 3, never on g(3) itself.",
    },
    lm2: {
      isCorrect: true,
      feedback: "Exact limit mastery! You separated point definition from neighborhood convergence.",
    },
    lm3: {
      isCorrect: false,
      feedback: "A hole leaves g(3) undefined even when the limit exists.",
    },
  },
  "CALC-02": {
    ch1: {
      isCorrect: false,
      feedback: "Amplitude is still 1; the 5 compresses the horizontal axis, speeding up the input rate.",
    },
    ch2: {
      isCorrect: true,
      feedback: "Clean composition mastery! You linked nested input velocity directly to the Chain Rule.",
    },
    ch3: {
      isCorrect: false,
      feedback: "The factor comes specifically from the derivative of the inner function 5x.",
    },
  },
  "CALC-03": {
    dv1: {
      isCorrect: false,
      feedback: "Negative height only tells you the curve is below the x-axis, not its direction.",
    },
    dv2: {
      isCorrect: true,
      feedback: "Concept repaired! Rate of change sign f'(x) is independent of height sign f(x).",
    },
    dv3: {
      isCorrect: false,
      feedback: "A curve is flat only where f'(x) = 0.",
    },
  },
  "CS-01": {
    r1: {
      isCorrect: false,
      feedback: "For length 1, idx === 0 matches arr.length - 1 immediately.",
    },
    r2: {
      isCorrect: true,
      feedback: "Spot on! On an empty array, arr.length - 1 is −1, so idx = 0 skips past the equality guard.",
    },
    r3: {
      isCorrect: false,
      feedback: "That hits indices 0 → 1 → 2 and terminates cleanly.",
    },
  },
  "CS-02": {
    a1: {
      isCorrect: false,
      feedback: "`const` locks the binding pointer, not the mutable fields inside the heap object.",
    },
    a2: {
      isCorrect: true,
      feedback: "Memory model repaired! You separated binding immutability from shared heap references.",
    },
    a3: {
      isCorrect: false,
      feedback: "Mutating a property on a const object reference is valid and mutates the shared object.",
    },
  },
  "CS-03": {
    ob1: {
      isCorrect: false,
      feedback: "That executes n + 1 times and reads nums[n] (undefined).",
    },
    ob2: {
      isCorrect: true,
      feedback: "Exact half-open [0, n) boundary mastery!",
    },
    ob3: {
      isCorrect: false,
      feedback: "Starting at 1 skips the first element nums[0].",
    },
  },
  "CS-04": {
    sc1: {
      isCorrect: false,
      feedback: "Writing `let` inside `{ ... }` creates a separate block-scoped variable.",
    },
    sc2: {
      isCorrect: true,
      feedback: "Lexical block scope verified! Reassignment omits `let`.",
    },
    sc3: {
      isCorrect: false,
      feedback: "Shadowing isolates bindings rather than combining values.",
    },
  },
};
