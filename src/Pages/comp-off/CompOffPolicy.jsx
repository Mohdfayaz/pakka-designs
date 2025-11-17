// comp-off/CompOffPolicy.jsx
import React from "react";

const Info = ({ children }) => (
  <div className="rounded-md border border-blue-200 bg-blue-50 text-blue-900 px-3 py-2 text-sm">{children}</div>
);

const Section = ({ title, children }) => (
  <section className="mb-6">
    <h3 className="text-base font-semibold mb-2">{title}</h3>
    {children}
  </section>
);

export default function CompOffPolicy() {
  const year = new Date().getFullYear();
  const yearEnd = new Date(year, 11, 31).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="max-w-5xl">
      <h2 className="text-xl font-semibold mb-4">Comp Offs</h2>
      <p className="text-gray-600 mb-8">
        This leave type is used to provide additional leave for extra work (off/extra work etc.).
      </p>

      <Section title="Leave Quota">
        <Info>
          You are allocated a total of <strong>0 days</strong> of leave in a year beginning <strong>Jan {year}</strong> till <strong>Dec {year}</strong>. You can
          consume this leave in the same year they are accrued/credited.
        </Info>

        <p className="text-sm text-gray-600 mt-3">
          You are allowed to have more than annual quota of leave, if you are granted additional leave manually by your management.
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="min-w-[480px] text-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr className="[&>th]:text-left [&>th]:px-3 [&>th]:py-2 text-gray-600">
                <th>DATE</th>
                <th>CHANGE (DAYS)</th>
                <th>BALANCE (DAYS)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="[&>td]:px-3 [&>td]:py-2 border-t">
                <td>01 Jan {year}</td>
                <td>0</td>
                <td>0</td>
              </tr>
            </tbody>
          </table>
          <p className="text-[11px] text-gray-500 mt-2 space-x-3">
            <span>* Consumed Leave Balance imported from Excel</span>
            <span># Carryover Leave Balance imported from Excel</span>
            <span>% Carryover Leave Balance from another leave type</span>
            <span>^ Leave balance expired because of expiration policy</span>
            <span>&amp; Earned Leave Carryover imported from Excel</span>
            <span>$ Earned Leave Accrual imported using Excel</span>
          </p>
        </div>
      </Section>

      <Section title="Applying for a Leave">
        <p className="text-sm text-gray-700">Comp Offs can be applied by you on your own or a manager can apply on your behalf.</p>
        <Info className="mt-3">You can apply for full day, as well as half-day of Comp Offs.</Info>
      </Section>

      <Section title="Restriction for Applying Leave">
        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
          <li>For applying a leave duration of 1 or more days, you need to apply at least 15 calendar days before of which there have to be at least 7 working days.</li>
          <li>You can apply leave for a past day, but not beyond 28 calendar days back.</li>
          <li>Comp Offs requires comment while applying leave.</li>
        </ul>
      </Section>

      <Section title="Restrictions after joining">
        <p className="text-sm text-gray-700">You are able to consume leave 0 days after joining date.</p>
      </Section>

      <Section title={`Leave balances at the end of the year (${yearEnd})`}>
        <p className="text-sm text-gray-700">At the end of the leave calendar year, the following policies apply:</p>
        <ul className="list-disc ml-5 text-sm text-gray-700 mt-1">
          <li>All Leave balances expire or get reset.</li>
        </ul>
      </Section>
    </div>
  );
}
