import type { Metadata } from "next";
import { QuizFlow } from "./quiz-flow";

export const metadata: Metadata = {
  title: "The quiz — AI Archetype Quiz",
};

export default function QuizPage() {
  return <QuizFlow />;
}
