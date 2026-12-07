(() => {
      'use strict';

      function oge(etiket, metin, sinif) {
        const dugum = document.createElement(etiket);
        if (metin != null) dugum.textContent = String(metin);
        if (sinif) dugum.className = sinif;
        return dugum;
      }

      function sade(metin) {
        return String(metin ?? '')
          .toLocaleLowerCase('tr')
          .replace(/ı/g, 'i')
          .normalize('NFD')
          .replace(/\p{Diacritic}/gu, '')
          .trim();
      }

      function havuzSinifi(havuz) {
        const h = sade(havuz);
        if (h.includes('claude') || h.includes('anthropic')) return 'havuz-claude';
        if (h.includes('codex') || h.includes('openai')) return 'havuz-codex';
        if (h.includes('agy') || h.includes('gemini') || h.includes('google')) return 'havuz-agy';
        if (h.includes('copilot') || h.includes('github')) return 'havuz-copilot';
        if (h.includes('glm') || h.includes('zhipu')) return 'havuz-glm';
        return 'havuz-diger';
      }

      function duzeySinifi(deger) {
        const d = sade(deger);
        if (!d) return '';
        if (/(yuksek|iyi|guclu|harika|mukemmel)/.test(d)) return 'ok';
        if (/(orta|makul|dengeli)/.test(d)) return 'info';
        if (/(az|dusuk|sinirli|pahali|zayif)/.test(d)) return 'az';
        if (/(yok|kotu|kacin)/.test(d)) return 'yok';
        return '';
      }

      function basariMetni(basari) {
        if (basari == null || basari === '') return '—';
        if (typeof basari === 'number' && Number.isFinite(basari)) {
          return basari >= 0 && basari <= 1
            ? `%${Math.round(basari * 100)}`
            : `%${Math.round(basari)}`;
        }
        return String(basari);
      }

      function listeBloku(baslik, maddeler, sinif) {
        const blok = oge('div', null, 'guc-liste-blok ' + sinif);
        blok.append(oge('h4', baslik));
        const liste = Array.isArray(maddeler) ? maddeler : [];
        if (!liste.length) {
          blok.append(oge('span', '—', 'secim-yok'));
          return blok;
        }
        const ul = oge('ul', null, 'guc-liste');
        for (const m of liste) {
          const li = oge('li');
          const tur = typeof m === 'string' ? '' : (m?.tur ?? '');
          const neden = typeof m === 'string' ? m : (m?.neden ?? '');
          const kanit = typeof m === 'string' ? '' : (m?.kanit ?? '');
          const ust = oge('div', null, 'guc-madde-ust');
          if (tur) ust.append(oge('strong', tur, 'guc-madde-tur'));
          if (neden) ust.append(oge('span', neden, 'guc-madde-neden'));
          if (ust.childNodes.length) li.append(ust);
          if (kanit) li.append(oge('span', kanit, 'guc-kanit'));
          ul.append(li);
        }
        blok.append(ul);
        return blok;
      }

      function oneriTablosu(oneriler) {
        const kap = oge('div', null, 'karne-tablo-kap');
        const tablo = oge('table', null, 'karar-tablo guc-tablo');
        const thead = oge('thead');
        const basRow = oge('tr');
        for (const baslik of ['İş türü', 'Birinci', 'Yedek', 'Neden']) {
          const th = oge('th', baslik);
          th.scope = 'col';
          basRow.append(th);
        }
        thead.append(basRow);
        const tbody = oge('tbody');
        for (const o of oneriler) {
          const tr = oge('tr');
          const tdTur = oge('td');
          tdTur.dataset.baslik = 'İş türü';
          tdTur.append(oge('span', o?.tur || '—', 'guc-tur-ad'));

          const tdBirinci = oge('td');
          tdBirinci.dataset.baslik = 'Birinci';
          tdBirinci.append(o?.birinci
            ? oge('span', o.birinci, 'guc-birinci')
            : oge('span', '—', 'secim-yok'));

          const tdYedek = oge('td');
          tdYedek.dataset.baslik = 'Yedek';
          tdYedek.append(o?.yedek
            ? oge('span', o.yedek, 'guc-yedek')
            : oge('span', '—', 'secim-yok'));

          const tdNeden = oge('td');
          tdNeden.dataset.baslik = 'Neden';
          tdNeden.append(o?.neden
            ? oge('span', o.neden, 'guc-neden')
            : oge('span', '—', 'secim-yok'));

          tr.append(tdTur, tdBirinci, tdYedek, tdNeden);
          tbody.append(tr);
        }
        tablo.append(thead, tbody);
        kap.append(tablo);
        return kap;
      }

      function modelKarti(m) {
        const kart = oge('article', null, 'guc-kart ' + havuzSinifi(m?.havuz));

        const ust = oge('div', null, 'guc-kart-ust');
        const kimlik = oge('div', null, 'guc-kimlik');
        kimlik.append(oge('h3', m?.ad || m?.id || 'Model', 'guc-model-ad'));
        if (m?.havuz) {
          const havuzEtiket = oge('span', null, 'guc-havuz-etiket');
          havuzEtiket.append(oge('span', null, 'guc-havuz-nokta'), oge('span', m.havuz));
          kimlik.append(havuzEtiket);
        }

        const istatistikParcalar = [];
        if (m?.is_sayisi != null) istatistikParcalar.push(`${m.is_sayisi} iş`);
        if (m?.basari != null && m.basari !== '') istatistikParcalar.push(`Başarı ${basariMetni(m.basari)}`);
        if (m?.ortalama_dk != null) {
          const dkStr = typeof m.ortalama_dk === 'number' && Number.isFinite(m.ortalama_dk)
            ? `ort. ${Math.round(m.ortalama_dk)} dk`
            : String(m.ortalama_dk);
          istatistikParcalar.push(dkStr);
        }
        ust.append(kimlik);
        if (istatistikParcalar.length) {
          ust.append(oge('span', istatistikParcalar.join(' · '), 'guc-istatistik'));
        }
        kart.append(ust);

        const rozetler = oge('div', null, 'guc-rozetler');
        if (m?.guven) {
          const sinif = duzeySinifi(m.guven);
          rozetler.append(oge('span', `Güven: ${m.guven}`, 'rozet' + (sinif ? ' ' + sinif : '')));
        }
        if (m?.fiyat_performans) {
          const sinif = duzeySinifi(m.fiyat_performans);
          rozetler.append(oge('span', `F/P: ${m.fiyat_performans}`, 'rozet' + (sinif ? ' ' + sinif : '')));
        }
        if (m?.maliyet) {
          rozetler.append(oge('span', m.maliyet, 'etiket mono'));
        }
        if (rozetler.childNodes.length) kart.append(rozetler);

        kart.append(
          listeBloku('Güçlü yanlar', m?.guclu, 'guc-guclu'),
          listeBloku('Zayıf yanlar', m?.zayif, 'guc-zayif'),
        );

        if (m?.oneri || m?.denenecek) {
          const alt = oge('div', null, 'guc-alt');
          if (m.oneri) {
            const p = oge('p', null, 'guc-satir');
            p.append(oge('strong', 'Öneri:', 'guc-etiket-oneri'), oge('span', m.oneri));
            alt.append(p);
          }
          if (m.denenecek) {
            const p = oge('p', null, 'guc-satir');
            p.append(oge('strong', 'Denenecek:', 'guc-etiket-denenecek'), oge('span', m.denenecek));
            alt.append(p);
          }
          kart.append(alt);
        }

        return kart;
      }

      function gucHaritasiCiz() {
        const icerik = document.getElementById('guc-icerik');
        const guncelEl = document.getElementById('guc-guncel');
        const yontemEl = document.getElementById('guc-yontem');
        if (!icerik) return;

        const karne = window.KARNE ?? window.Kule?.anlikVeri?.()?.karne ?? null;
        const gh = karne?.gucHaritasi;
        if (!gh || typeof gh !== 'object') {
          if (guncelEl) { guncelEl.textContent = ''; guncelEl.hidden = true; }
          if (yontemEl) { yontemEl.textContent = ''; yontemEl.hidden = true; }
          icerik.replaceChildren(oge('p', 'Araştırma henüz yok', 'guc-bos-kutu'));
          return;
        }

        if (guncelEl) {
          guncelEl.textContent = gh.guncel ? String(gh.guncel) : '';
          guncelEl.hidden = !gh.guncel;
        }
        if (yontemEl) {
          yontemEl.textContent = gh.yontem ? String(gh.yontem) : '';
          yontemEl.hidden = !gh.yontem;
        }

        const parcalar = [];
        if (Array.isArray(gh.is_turu_onerisi) && gh.is_turu_onerisi.length) {
          parcalar.push(oneriTablosu(gh.is_turu_onerisi));
        }
        if (Array.isArray(gh.modeller) && gh.modeller.length) {
          const kartlar = oge('div', null, 'guc-kartlar');
          for (const m of gh.modeller) kartlar.append(modelKarti(m));
          parcalar.push(kartlar);
        }
        if (!parcalar.length) {
          parcalar.push(oge('p', 'Araştırma henüz yok', 'guc-bos-kutu'));
        }
        icerik.replaceChildren(...parcalar);
      }

      window.gucHaritasiCiz = gucHaritasiCiz;

      function baslat() {
        gucHaritasiCiz();
        if (typeof window.KARNE === 'undefined' && window.Kule && typeof window.Kule.canliYenile === 'function') {
          void window.Kule.canliYenile().then(() => gucHaritasiCiz());
          setInterval(gucHaritasiCiz, 15000);
        }
      }

      if (typeof document !== 'undefined') {
        if (document.readyState && document.readyState !== 'loading') baslat();
        else if (typeof document.addEventListener === 'function') document.addEventListener('DOMContentLoaded', baslat);
        else baslat();
      }
    })();
