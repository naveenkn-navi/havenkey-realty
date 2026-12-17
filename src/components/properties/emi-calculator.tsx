"use client";

import React, { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calculateMortgageBreakdown } from "@/lib/mortgage";
import { formatINR, formatINRFull } from "@/lib/format";
import type { ListingType } from "@/lib/types/domain";
import { cn } from "@/lib/utils";

interface EMICalculatorProps {
  propertyPrice: number;
  annualPropertyTax: number;
  monthlyMaintenance: number;
  listingType: ListingType;
}

export function EMICalculator({
  propertyPrice,
  annualPropertyTax,
  monthlyMaintenance,
  listingType,
}: EMICalculatorProps) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRatePercent, setInterestRatePercent] = useState(8.65);
  const [tenureYears, setTenureYears] = useState(20);

  const breakdown = useMemo(
    () =>
      calculateMortgageBreakdown({
        propertyPrice,
        downPaymentPercent,
        interestRatePercent,
        tenureYears,
        annualPropertyTax,
        monthlyMaintenance,
        monthlyInsurance: listingType === "sale" ? 2500 : 0,
      }),
    [
      propertyPrice,
      downPaymentPercent,
      interestRatePercent,
      tenureYears,
      annualPropertyTax,
      monthlyMaintenance,
      listingType,
    ]
  );

  if (listingType === "rent") {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Lease Financial Summary
            </h2>
            <p className="text-xs text-slate-500">
              Standard executive lease terms in INR
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100">
            <p className="text-xs font-medium text-slate-500">Monthly Rent</p>
            <p className="mt-1 text-lg font-bold text-[#0F172A] tabular-nums">
              {formatINR(propertyPrice, "rent")}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100">
            <p className="text-xs font-medium text-slate-500">
              Security Deposit (6 mos)
            </p>
            <p className="mt-1 text-lg font-bold text-[#0F172A] tabular-nums">
              {formatINR(propertyPrice * 6)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100">
            <p className="text-xs font-medium text-slate-500">Lock-In Period</p>
            <p className="mt-1 text-lg font-bold text-[#0F172A]">11 Months</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="emi-calculator"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Home Loan &amp; EMI Calculator
            </h2>
            <p className="text-xs text-slate-500">
              Estimate your monthly ownership outflow in INR
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-slate-500">
            Est. Monthly Outflow
          </p>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatINRFull(breakdown.totalMonthlyPayment)}
            <span className="text-xs font-medium text-slate-500"> / mo</span>
          </p>
        </div>
      </div>

      {/* Stacked Breakdown Bar */}
      <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          style={{ width: `${breakdown.principalSharePercent}%` }}
          className="bg-[#0F172A] transition-all"
          title="Principal & Interest"
        />
        <div
          style={{ width: `${breakdown.taxSharePercent}%` }}
          className="bg-[#2563EB] transition-all"
          title="Property Tax"
        />
        <div
          style={{ width: `${breakdown.maintenanceSharePercent}%` }}
          className="bg-emerald-500 transition-all"
          title="Society Maintenance"
        />
        <div
          style={{ width: `${breakdown.insuranceSharePercent}%` }}
          className="bg-amber-400 transition-all"
          title="Home Insurance"
        />
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-100">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
            Loan EMI
          </span>
          <p className="mt-1 font-bold text-[#0F172A] tabular-nums">
            {formatINRFull(breakdown.monthlyPrincipalAndInterest)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-100">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            Property Tax
          </span>
          <p className="mt-1 font-bold text-[#0F172A] tabular-nums">
            {formatINRFull(breakdown.monthlyPropertyTax)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-100">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Maintenance
          </span>
          <p className="mt-1 font-bold text-[#0F172A] tabular-nums">
            {formatINRFull(breakdown.monthlyMaintenance)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-100">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Insurance
          </span>
          <p className="mt-1 font-bold text-[#0F172A] tabular-nums">
            {formatINRFull(breakdown.monthlyInsurance)}
          </p>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600">Down Payment</span>
            <span className="text-[#0F172A] tabular-nums">
              {downPaymentPercent}% ({formatINR(breakdown.downPaymentAmount)})
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={70}
            step={5}
            value={downPaymentPercent}
            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            className="mt-2 w-full accent-[#2563EB] cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600">Interest Rate (p.a.)</span>
            <span className="text-[#0F172A] tabular-nums">
              {interestRatePercent.toFixed(2)}%
            </span>
          </div>
          <input
            type="range"
            min={6.5}
            max={11.5}
            step={0.05}
            value={interestRatePercent}
            onChange={(e) => setInterestRatePercent(Number(e.target.value))}
            className="mt-2 w-full accent-[#2563EB] cursor-pointer"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-600">
            Loan Tenure (Years)
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[10, 15, 20, 25, 30].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setTenureYears(yr)}
                className={cn(
                  "flex-1 min-w-[44px] rounded-lg border py-1.5 text-xs font-bold tabular-nums cursor-pointer transition-colors",
                  tenureYears === yr
                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {yr}Y
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 tabular-nums">
        <span>
          Principal Loan:{" "}
          <strong className="text-[#0F172A]">
            {formatINR(breakdown.loanAmount)}
          </strong>
        </span>
        <span>
          Total Interest ({tenureYears} yrs):{" "}
          <strong className="text-[#0F172A]">
            {formatINR(breakdown.totalInterestPayable)}
          </strong>
        </span>
      </div>
    </section>
  );
}
