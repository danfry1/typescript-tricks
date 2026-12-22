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
