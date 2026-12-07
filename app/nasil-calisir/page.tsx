import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Nasıl Çalışır? | Görev Defteri",
};

export default function HowItWorksPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
        <div className="mb-5">
          <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200 mb-2">
            Özet Not (6 Cümle)
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Nasıl Çalışır?</h1>
        </div>

        <div className="space-y-4 text-slate-700 leading-relaxed text-base">
          <p>
            API, bir uygulamanın veri tabanındaki bilgileri başka programların
            veya sayfaların kontrollü biçimde okuyup değiştirebilmesi için
            dışarıya açtığı standart kapıdır.
          </p>
          <p>
            Bu projede web sayfası herkese açık kalırken,{" "}
            <code className="text-sm font-mono bg-slate-100 px-1.5 py-0.5 rounded">
              /api/tasks
            </code>{" "}
            adresleri{" "}
            <code className="text-sm font-mono bg-slate-100 px-1.5 py-0.5 rounded">
              Authorization: Bearer
            </code>{" "}
            başlığında gönderilen gizli bir API anahtarıyla korunur.
          </p>
          <p>
            Sunucu gelen her istekte bu anahtarı kendi ortam değişkenindeki{" "}
            <code className="text-sm font-mono bg-slate-100 px-1.5 py-0.5 rounded">
              API_KEY
            </code>{" "}
            ile karşılaştırır ve anahtar yoksa ya da yanlışsa işlemi yapmadan
            401 hatası döner.
          </p>
          <p>
            Canlı döviz kuru bilgisi için sayfa dış servise doğrudan gitmez;
            kendi sunucumdaki{" "}
            <code className="text-sm font-mono bg-slate-100 px-1.5 py-0.5 rounded">
              /api/kur
            </code>{" "}
            uç noktası ExchangeRate-API servisini çağırıp yalnızca gereken
            alanları JSON olarak döndürür.
          </p>
          <p>
            Aynı standart API sözleşmesini kullandığımız için API Test Konsolu
            üzerinden sunucu adresini ve anahtarı değiştirerek sınıf
            arkadaşlarımın projelerine de bağlanabiliyorum.
          </p>
          <p>
            Sınıf testinde [Arkadaşının Adı] arkadaşımın API&apos;sine
            bağlandığımda kendi görev listesini JSON olarak döndürdüğünü gördüm
            ve listesine kendi ziyaret görevimi ekleyip sildim.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Sınıf İçi Hatırlatma:</strong> Son teslimden önce son
          cümledeki <code>[Arkadaşının Adı]</code> bölümünü sınıfta test
          ettiğin arkadaşının adı ve gözleminle güncellemeyi unutma (
          <code>app/nasil-calisir/page.tsx</code>).
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            ← Görev Listesine Dön
          </Link>
          <Link
            href="/konsol"
            className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
          >
            API Test Konsolunu Aç
          </Link>
        </div>
      </section>
    </div>
  );
}
