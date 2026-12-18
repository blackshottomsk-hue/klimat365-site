// The same area limits apply to the price list and the calculator.
export const installationRates = [
  { maxArea: 25, power: "2,5", price: 17000 },
  { maxArea: 35, power: "3,5", price: 19000 },
  { maxArea: 50, power: "5,0", price: 22000 },
  { maxArea: 70, power: "7,0", price: 26000 },
] as const;

export const installationRows = installationRates.map(({ maxArea, power, price }) => ({
  label: `до ${power} кВт (до ${maxArea} м²)`,
  price: `от ${price.toLocaleString("ru-RU")} ₽`,
}));

export function installationRate(area: number) {
  return installationRates.find(rate => area <= rate.maxArea);
}
