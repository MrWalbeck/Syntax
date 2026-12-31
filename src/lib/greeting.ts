// The Home greeting prints the learner's name beside the streak chip. A long
// name steps its font size down so it stays clear of the chip; short names keep
// the full size. The name itself is never shortened.
export const GREETING_SIZES = [32, 29, 26, 23, 21, 19, 17] as const;

export function greetingNameSize(name: string): number {
 const length = name.trim().length;
 if (length <= 11) return 32;
 if (length <= 14) return 29;
 if (length <= 16) return 26;
 if (length <= 19) return 21;
 if (length <= 25) return 19;
 return 17;
}
