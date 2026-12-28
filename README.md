# fitstory
## Měření návštěvnosti (v0.4.42)

Od 28. 12. 2026 veřejné návštěvy měří Cloudflare Web Analytics (samostatný web `fit.lubarek.cz`, bez analytických cookies, fingerprintingu a klientských identifikátorů). Historická data zůstala v GA4; GA4 již nesbírá nové návštěvy na tomto webu. V administraci jsou odkazy na nový a historický přehled.

Beacon se spustí nejvýše jednou po potvrzeném anonymním přístupu k veřejné stránce. Neměří SPA navigaci, respektuje GPC/DNT a vynechává URL s autorizačními parametry. Pokud se návštěvník následně přihlásí jako vlastník, stránka se obnoví před zobrazením soukromých dat a beacon se nenačte. Po odhlášení z již přihlášené stránky měření začne až při příštím načtení. Souhrnné návštěvy z Cloudflare nejsou totéž co počet aktivních uživatelů GA4. Informace o měření jsou v patičce veřejného webu.
