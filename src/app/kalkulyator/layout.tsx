import { buildMetadata } from "../../lib/seo";

export const metadata = buildMetadata({
  title: "Калькулятор стоимости монтажа и обслуживания кондиционеров в СПб",
  description: "Рассчитайте стоимость установки, обслуживания или диагностики кондиционера с учётом площади помещения, типа блока и длины трассы.",
  path: "/kalkulyator",
});

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
