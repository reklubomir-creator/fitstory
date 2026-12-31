# fitstory
## Měření návštěvnosti (v0.4.42)

Od 28. 12. 2026 veřejné návštěvy měří Cloudflare Web Analytics (samostatný web `fit.lubarek.cz`, bez analytických cookies, fingerprintingu a klientských identifikátorů). Historická data zůstala v GA4; GA4 již nesbírá nové návštěvy na tomto webu. V administraci jsou odkazy na nový a historický přehled.

Beacon se spustí nejvýše jednou po potvrzeném anonymním přístupu k veřejné stránce. Neměří SPA navigaci, respektuje GPC/DNT a vynechává URL s autorizačními parametry. Pokud se návštěvník následně přihlásí jako vlastník, stránka se obnoví před zobrazením soukromých dat a beacon se nenačte. Po odhlášení z již přihlášené stránky měření začne až při příštím načtení. Souhrnné návštěvy z Cloudflare nejsou totéž co počet aktivních uživatelů GA4. Informace o měření jsou v patičce veřejného webu.


## Přenos váhy z Radar 2027 (v0.4.43)
Odkaz `#weight-import?date=YYYY-MM-DD&kg=...` připraví datum a hodnotu v existujícím formuláři vlastníka. Nepřihlášený návštěvník musí použít stávající přihlášení. Bez ručního uložení a potvrzení se nic nezapíše. Platí stávající potvrzení při nahrazení záznamu stejného dne, záloha a třícestné sloučení do Firebase i aktualizace veřejného přehledu. Přenosové stránky se neměří analytikou; hash je z URL po přečtení odstraněn. Ověření: `node weight-import.test.cjs`.

## Dobrovolná podpora (v0.4.44)
Nenápadné srdíčko v záhlaví odkazuje na společnou stránku podpory projektu. Otevře novou kartu bez předávání adresy původní stránky, neprovádí platbu ani nemění data nebo přihlášení. Platební údaje nejsou součástí tohoto webu; zobrazí se až na záměrně otevřené stránce.

## Podpora přímo v aplikaci (v0.4.45)
Kliknutí na srdíčko otevře QR platbu v místním dialogu, nikoli novou kartu. Veřejná platební data se načítají z centrálního JSON až po kliknutí, bez přihlašovacích údajů a referreru. Zdrojový skript je lokální; pokud není dostupný, původní odkaz poskytne bezpečnou záložní cestu. Stav aplikace zůstává zachován.
