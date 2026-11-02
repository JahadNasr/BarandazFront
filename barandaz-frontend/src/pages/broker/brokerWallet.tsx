import { Wallet } from "lucide-react";

export default function BrokerWallet() {
  return (
    <div className="mx-auto max-w-[1450px] px-5 pb-10 pt-8 lg:px-10">
      <h1 className="text-2xl font-black sm:text-3xl">کیف پول</h1>

      <p className="mt-2 text-sm text-neutral-500">
        مدیریت اعتبار و کیف پول کارگزار
      </p>

      <div className="mt-8 rounded-2xl border border-[#e5e5e0] bg-white p-12 text-center shadow-sm">
        <Wallet className="mx-auto h-12 w-12 text-neutral-300" />

        <p className="mt-5 text-sm font-bold text-neutral-500">
          این بخش در حال تکمیل است.
        </p>
      </div>
    </div>
  );
}
