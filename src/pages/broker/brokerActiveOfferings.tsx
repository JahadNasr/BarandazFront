import { Link } from "react-router-dom";
import { ArrowRight, Flame } from "lucide-react";

export default function BrokerActiveOfferings() {
  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>عرضه های فعال</h1>

          <p>عرضه های فعال کارگزار</p>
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
            <Flame style={{ width: 28, height: 28 }} />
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
            عرضه‌های فعال شما پس از تکمیل این بخش در همین قسمت نمایش داده
            می‌شوند.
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
