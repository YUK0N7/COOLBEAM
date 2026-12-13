import { createServerFn } from "@tanstack/react-start";
import { generateAdvice } from "./advice.server";
import { adviceContextSchema } from "./studio/advice";

export const getClimateAdvice = createServerFn({ method: "POST" })
  .inputValidator((data) => adviceContextSchema.parse(data))
  .handler(async ({ data }) => generateAdvice(data));
