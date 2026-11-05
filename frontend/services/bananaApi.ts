export type BananaPuzzle = {
  question: string;
  solution: number;
};

const BANANA_API_URL = "https://marcconrad.com/uob/banana/api.php?out=json";

export async function fetchBananaPuzzle(): Promise<BananaPuzzle> {
  const response = await fetch(`${BANANA_API_URL}&_=${Date.now()}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Banana API request failed (${response.status}).`);
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("question" in data) ||
    !("solution" in data) ||
    typeof data.question !== "string" ||
    typeof data.solution !== "number"
  ) {
    throw new Error("Invalid Banana API response. Please try again.");
  }

  return {
    question: data.question,
    solution: data.solution,
  };
}
