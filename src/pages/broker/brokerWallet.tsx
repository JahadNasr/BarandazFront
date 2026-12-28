import { Link } from "react-router-dom";
import { ArrowRight, Wallet } from "lucide-react";

export default function BrokerWallet() {
  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>کیف پول</h1>

          <p>مدیریت اعتبار و کیف پول کارگزار</p>
        </div>
      </div>

      {/* ================= حالت خالی ================= */}

      <section className="panel">
        <div style={{ padding: "56px 0", textAlign: "center" }}>
          <div
            style={{
              width: 62,
              height: 62,
              margin: "0 auto",
              borderRadius: 18,
              background: "var(--navy-soft)",
              color: "var(--navy)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Wallet style={{ width: 28, height: 28 }} />
          </div>

          <h3
            style={{
              marginTop: 16,
              fontSize: 14.5,
              fontWeight: 900,
              color: "var(--navy)",
            }}
          >
            این بخش در حال تکمیل است.
          </h3>

          <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
            کیف پول و مدیریت اعتبار کارگزار پس از تکمیل این بخش در همین قسمت
            فعال می‌شود.
          </p>

          <Link
            to="/broker"
            className="btn btn-ghost"
            style={{ marginTop: 18 }}
          >
            <ArrowRight className="ic" />
            بازگشت به داشبورد
          </Link>
        </div>
      </section>
    </div>
  );
}
