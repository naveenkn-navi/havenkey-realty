export interface MortgageInput {
  propertyPrice: number;
  downPaymentPercent: number;
  interestRatePercent: number;
  tenureYears: number;
  annualPropertyTax: number;
  monthlyMaintenance: number;
  monthlyInsurance: number;
}

export interface MortgageBreakdown {
  downPaymentAmount: number;
  loanAmount: number;
  monthlyPrincipalAndInterest: number;
  monthlyPropertyTax: number;
  monthlyMaintenance: number;
  monthlyInsurance: number;
  totalMonthlyPayment: number;
  totalInterestPayable: number;
  principalSharePercent: number;
  taxSharePercent: number;
  maintenanceSharePercent: number;
  insuranceSharePercent: number;
}

/**
 * Computes standard reducing-balance EMI plus recurring ownership costs.
 */
export function calculateMortgageBreakdown(input: MortgageInput): MortgageBreakdown {
  const price = Math.max(0, input.propertyPrice);
  const downPct = Math.min(90, Math.max(0, input.downPaymentPercent));
  const downPaymentAmount = Math.round((price * downPct) / 100);
  const loanAmount = Math.max(0, price - downPaymentAmount);

  const months = Math.max(1, input.tenureYears * 12);
  const monthlyRate = Math.max(0, input.interestRatePercent) / 100 / 12;

  let monthlyPrincipalAndInterest = 0;
  if (loanAmount > 0) {
    if (monthlyRate === 0) {
      monthlyPrincipalAndInterest = loanAmount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPrincipalAndInterest =
        (loanAmount * (monthlyRate * factor)) / (factor - 1);
    }
  }

  const monthlyPropertyTax = Math.max(0, input.annualPropertyTax) / 12;
  const monthlyMaintenance = Math.max(0, input.monthlyMaintenance);
  const monthlyInsurance = Math.max(0, input.monthlyInsurance);

  const totalMonthlyPayment =
    monthlyPrincipalAndInterest +
    monthlyPropertyTax +
    monthlyMaintenance +
    monthlyInsurance;

  const totalInterestPayable = Math.max(
    0,
    monthlyPrincipalAndInterest * months - loanAmount
  );

  const safeTotal = totalMonthlyPayment > 0 ? totalMonthlyPayment : 1;

  return {
    downPaymentAmount,
    loanAmount,
    monthlyPrincipalAndInterest: Math.round(monthlyPrincipalAndInterest),
    monthlyPropertyTax: Math.round(monthlyPropertyTax),
    monthlyMaintenance: Math.round(monthlyMaintenance),
    monthlyInsurance: Math.round(monthlyInsurance),
    totalMonthlyPayment: Math.round(totalMonthlyPayment),
    totalInterestPayable: Math.round(totalInterestPayable),
    principalSharePercent: (monthlyPrincipalAndInterest / safeTotal) * 100,
    taxSharePercent: (monthlyPropertyTax / safeTotal) * 100,
    maintenanceSharePercent: (monthlyMaintenance / safeTotal) * 100,
    insuranceSharePercent: (monthlyInsurance / safeTotal) * 100,
  };
}
