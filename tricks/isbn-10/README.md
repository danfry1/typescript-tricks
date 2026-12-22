# isbn-10

A function parameter that only accepts ISBN-10 strings with a valid check digit, with or without hyphens.

```ts
type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Tup<N extends number, A extends 0[] = []> = A["length"] extends N ? A : Tup<N, [...A, 0]>;
type Mod11<A extends 0[]> = A extends [...Tup<11>, ...infer R extends 0[]] ? Mod11<R> : A;
type Val<C> = C extends "X" ? Tup<10> : C extends `${infer N extends number}` ? Tup<N> : never;
type Strip<S> = S extends `${infer A}-${infer B}` ? Strip<`${A}${B}`> : S;

// s = running digit sum, t = running sum of s. weights 10..1 for free, all mod 11
type Check<S, Sum extends 0[] = [], T extends 0[] = [], I extends 0[] = []> =
  S extends `${infer C}${infer Rest}`
    ? C extends Digit | (Rest extends "" ? "X" : never)
      ? Check<Rest, Mod11<[...Sum, ...Val<C>]>, Mod11<[...T, ...Sum, ...Val<C>]>, [...I, 0]>
      : false
    : [I["length"], T["length"]] extends [10, 0] ? true : false;

type Isbn10<S extends string> = Check<Strip<S>> extends true ? S : `not a valid ISBN-10: ${S}`;
declare function isbn<const S extends string>(s: Isbn10<S>): S;

isbn("0-306-40615-2"); // ok
isbn("0-8044-2957-X"); // ok
isbn("0306406152");    // ok
// @ts-expect-error wrong check digit
isbn("0-306-40615-3");
// @ts-expect-error two digits swapped
isbn("0-306-40651-2");
// @ts-expect-error X only allowed last
isbn("0-30X-40615-2");
// @ts-expect-error too short
isbn("0-306-4061-2");
```

[Open in TS Playground][playground]

## How it works

- `Strip` removes hyphens anywhere in the string before the check runs.
- `Check` walks each character left to right, keeping two running totals mod 11: `Sum` (the digit sum) and `T` (the sum of those partial sums). That double accumulation gives the ISBN-10 weights 10, 9, …, 1 without multiplication.
- `Val<"X">` is a 10-tuple, and `"X"` is only accepted when `Rest extends ""` (the last character). Digits use `Val` as a tuple of that length.
- The ISBN passes when there are exactly 10 characters and `T` is empty (i.e. the weighted sum is 0 mod 11).

## Limits

- The argument has to be a string literal. A value typed as `string` is rejected.
- Lowercase `"x"` and spaces are rejected.
- Empty or too-long inputs fail the exact-length check.
- `Strip` strips hyphens anywhere, so strings like `"--0306406152--"` pass.

[playground]: https://www.typescriptlang.org/play?#code/C4TwDgpgBAIglgczsKBeKAiADBqAfTARlwIwCYTMBmSjAFloFZaA2WgdloA5aBODANwAoUJCgAVAK5gAPADkoEAB7AIAOwAmAZyhrJAWwBGEAE4AaKAEFFK9dqhYA2gF00UFwD43lxxgA26gjAABYYrsqqmjoKAPxWUABcEtLyFo4AdJmWFljOHsKi0ACyAPYahIQy1hF2Ok553jaR9hmZUrIVHhaZ6XBqAGamUABKTbUOLq5xpeWVw15JlgXg0ABqAIZ+MgDCXujbY1GYABq4ce0yhFgLUAc1RwAGACQA3n2DJlAK9-Z6RqYAXweUHOKTkNzUEAAbqZlmIAMrAExwWTwvZQeGHezPN4DIaWAEAWle7yGACEgSCMUiUTIcQTXhSHjd4cIhAB6dlQHToEySNRqPoIKAaRDIbkGCwoXn8wVqYVaAxQEr9bnpKAAdwgiGCwB0V0yhCg-RKn36JggEAsmz8UH0ZSgFREK1uwQgAGMANYyeEWeFKn51FxuFwWcRYoOudChqAASQjEyj7gaqCEUAxCZxpM+2wBJLxn2GEC0wCBafTVLutiO8CQKAIAAoiyWExgzidcElITCTABKcsVytur0yZvACwzCoyVrpf36bqZDZbXZ5CdlKcz8QL2eSqA9Jc7Dyr9w9WM5PIDitJfqbLQQS9JRyx3wBeUhMJhl+Bd-OcLVlpXOeVJIpI0DXreEBsoUcZaIYahXD6CYlsi8rotsw7eoiyKoh4XiBlAIHQHEmJJA8aglCg6xQFCmxwBocbwmSciElcSSvPCQLCBoHp+OsFrGvy7rAHAJRqFAcCwWoMjuqJLaYvhyFCh4DZaEksaSQhaK9kkrJCEIElwQ22CElQWAsISdBmYQjCEhQvYCFAnLKp6+mSUZWCElwWB0HQtm8Iw7CEqc9mOVyJQuQZajuaZLCWSw1l2Q5FZOeFHJcgAAnqhLKJAQnZSYJimpqhXylA7oYSKYrAK5hnGTFFlWTZND2WlUCZVo2VKLlwD5YVnzABqJSVXWOhaBq6xgJAGg1VFdVmQ1LCMIQtkYC1TntZ13W9UVxzKmofggFANolFq9G8SWM3uSZWDHAt1krWtGVZTlHo9aYfUESUQ1aMEprVZFV31XFy2JUIQA
