# Zevk çapalı creator adayları — İstanbul, 27 Kasım 2026

Ürün sahibi isteği: "çok daha iyi influencer'lardan videolar; saçma sapan mekan önerileri değil, yeni nesil çok iyi mekan önerisi yapanlar."

## Neden mevcut içerik zayıf

Canlı API'den ölçüldü (27.11.2026): İstanbul'da 93 mekan, 52 hesap. 44 hesabın yalnız bir videosu var; videoların üçte biri tek hesaptan (@istbucketlist, 32). Hesapların çoğu şehre gelen gezginler; mekanların önemli kısmı Sultanahmet teras restoranları ve zincirler. Sebep seçim yöntemi: "en çok beğenilen" anahtar kelime araması ve ≥50 bin izlenme eşiği izlenmeyi ölçer, zevki değil.

## Yöntem

Tersinden keşif: editörlerin seçtiği 76 mekan ([config/tastemaker-anchors.json](../../config/tastemaker-anchors.json); MICHELIN 2026 İstanbul yıldız + Bib Gourmand + seçkinin yeni nesil kısmı, yemek.com 2026 yeni mekanlar, Time Out 2024 yeni mekanlar ve kafeler, 7 üçüncü nesil kahveci asistan eklemesi) TikTok'ta tek tek arandı (`scripts/tastemaker-discover.mjs`, alaka sırası, bölge TR, mekan başına 1 sayfa). Videonun açıklaması ya da konum etiketi mekan adını içeriyorsa eşleşme sayıldı; mekanın kendi hesabı ve `excluded` hesaplar atıldı. İzlenme eşiği yok; takipçi sayısı sıralamaya girmiyor. En çok çapa çeken 25 hesabın son 10 videosu ayrıca çekildi.

Sonuç: 76 çapanın 65'inde eşleşme, 403 ayrı hesap, 48'i en az iki çapa mekanı çekmiş. Maliyet: 101 ScrapeCreators kredisi (~0,19 $). Ham yanıtlar: `~/viral-places-ref/content/tastemakers-2026-11-27/raw`.

Sınırlar: bu "İstanbul'un en iyi hesapları" sıralaması değil, yalnız bu 76 çapayla ve mekan başına tek sayfayla bulunan adaylar. "Mekan payı" son 10 videonun açıklamasında mekan sözcüğü geçme oranıdır, kaba bir ölçü. Videolar izlenmedi: çekim kalitesi, anlatım ve reklam oranı bilinmiyor. Çözünürlük bu uçtan ölçülemedi. Yalnız TikTok; Instagram'da daha güçlü hesaplar olabilir (NOT_RUN). Eşleşmeyen çapalar: Arkestra, Cuma, Aheste, Çil Moda, Rüya İstanbul, Not That Kitchen, Emi İstanbul, Casa Cooklife, Coffee Sapiens, Norm Coffee, Story Coffee.

## Adaylar (en az 2 çapa)

| Hesap | Çapa | Çektiği çapa mekanlar | Takipçi | Son video | 90 günde | Mekan payı | Medyan izlenme (son 10) | Bizde |
|---|---|---|---|---|---|---|---|---|
| [@gurmerehber](https://www.tiktok.com/@gurmerehber) | 7 | Foxy Nişantaşı, SADE Beş Denizler Mutfağı, Ahmet Ustam Ocakbaşı, BİZ İstanbul, Apartıman Yeniköy, Lokanta 1741, Kronotrop | 14.5 k | 2 gün önce | 7/10 | 100% | 20.3 k | — |
| [@degerlifurkan](https://www.tiktok.com/@degerlifurkan) | 5 | TURK Fatih Tutak, Araka, Muutto, Gallada, Tarantella Pizza Napoletana | 68.1 k | 1 gün önce | 10/10 | 10% | 14 k | 3 video |
| [@abartitesti](https://www.tiktok.com/@abartitesti) | 4 | Mahir Lokantası, mutfakkoz, Tavacı Recep Usta, Herise İstanbul | 57.5 k | 5 gün önce | 10/10 | 50% | 39.5 k | — |
| [@foodguidee_](https://www.tiktok.com/@foodguidee_) | 4 | Pandeli, Mürver, Manifest Roof, Tarantella Pizza Napoletana | 6.3 k | 1 gün önce | 7/10 | 70% | 19.3 k | 1 video |
| [@bi.mekangez](https://www.tiktok.com/@bi.mekangez) | 3 | Gallada, Manifest Roof, Machi | 6.8 k | 6 gün önce | 8/10 | 90% | 3.4 k | 7 video |
| [@kaankiser](https://www.tiktok.com/@kaankiser) | 3 | Mahir Lokantası, Tatbak, Nazende Cadde | 22.4 k | 1 gün önce | 10/10 | 60% | 90.4 k | — |
| [@dilaray95](https://www.tiktok.com/@dilaray95) | 3 | TURK Fatih Tutak, Gallada, Maison Mariel | 5.7 k | 10 gün önce | 10/10 | 0% | 5.7 k | — |
| [@reyhantirnakli](https://www.tiktok.com/@reyhantirnakli) | 3 | Ahmet Ustam Ocakbaşı, The Red Balloon, Apartıman Yeniköy | 3.4 k | 450 gün önce | 0/10 | 40% | 16.5 k | — |
| [@aysesa_](https://www.tiktok.com/@aysesa_) | 3 | AŞEKA, Herise İstanbul, İoki Nau | 70 k | 3 gün önce | 10/10 | 0% | 1.6 k | — |
| [@strollwithstyle7](https://www.tiktok.com/@strollwithstyle7) | 3 | SADE Beş Denizler Mutfağı, Ahmet Ustam Ocakbaşı, Maison Mariel | 1.1 k | 281 gün önce | 0/10 | 10% | 4.5 k | — |
| [@kahverehberi](https://www.tiktok.com/@kahverehberi) | 3 | Petra Roasting Co., Kronotrop, Montag Coffee Roasters | 1.4 k | 1 gün önce | 10/10 | 100% | 8.1 k | — |
| [@istbucketlist](https://www.tiktok.com/@istbucketlist) | 3 | Aila, Manifest Roof, 180° Coffee Bakery | 67.3 k | 18 gün önce | 3/10 | 50% | 68.5 k | 32 video |
| [@ustunecaygider](https://www.tiktok.com/@ustunecaygider) | 3 | Aila, Havuş Lokantası, Kompartıman | 12.6 k | 2 gün önce | 7/10 | 100% | 8.5 k | — |
| [@senacansizz](https://www.tiktok.com/@senacansizz) | 3 | Yeni Lokanta, Apartıman Yeniköy, June | 2.1 k | 0 gün önce | 8/10 | 60% | 281 | — |
| [@lifeisrollie4](https://www.tiktok.com/@lifeisrollie4) | 3 | Mahir Lokantası, mutfakkoz, Sapa İstanbul | 27 | 2 gün önce | 10/10 | 90% | 634 | — |
| [@gitsekya](https://www.tiktok.com/@gitsekya) | 3 | SADE Beş Denizler Mutfağı, Petra Roasting Co., Kronotrop | 1 k | 8 gün önce | 7/10 | 70% | 1.6 k | — |
| [@umamiholic](https://www.tiktok.com/@umamiholic) | 3 | Pandeli, Nazende Cadde, Gallada | 808 | 0 gün önce | 10/10 | 10% | 147 | — |
| [@kisikatesakademi](https://www.tiktok.com/@kisikatesakademi) | 3 | Basta Neo Bistro, Herise İstanbul, Aida vino e cucina | 1.3 k | 4 gün önce | 10/10 | 100% | 1.2 k | — |
| [@gurmoss.tv](https://www.tiktok.com/@gurmoss.tv) | 2 | telezzüz, Mürver | 129.7 k | 1 gün önce | 10/10 | 100% | 5.5 k | — |
| [@wingscard](https://www.tiktok.com/@wingscard) | 2 | The Red Balloon, Lokanta Limu | 67.8 k | 3 gün önce | 10/10 | 10% | 895 | — |
| [@enes](https://www.tiktok.com/@enes) | 2 | Muutto, Sakhalin İstanbul | 86.5 k | 2 gün önce | 7/10 | 100% | 582.8 k | — |
| [@melikeaydemmir](https://www.tiktok.com/@melikeaydemmir) | 2 | mutfakkoz, Aida vino e cucina | 3.6 k | 40 gün önce | 1/10 | 0% | 7.2 k | — |
| [@yenitatl](https://www.tiktok.com/@yenitatl) | 2 | Göçmen Artisan Bakery, Nite Ortaköy | 1.2 k | 2 gün önce | 8/10 | 90% | 1.4 k | — |
| [@thehiddencoconut](https://www.tiktok.com/@thehiddencoconut) | 2 | Karaköy Lokantası, Montag Coffee Roasters | 4.2 k | 29 gün önce | 7/10 | 0% | 655 | — |
| [@mrluxurytravels](https://www.tiktok.com/@mrluxurytravels) | 2 | TURK Fatih Tutak, Gallada | 314.3 k | 0 gün önce | 10/10 | 0% | 767 | — |
| [@taste.code](https://www.tiktok.com/@taste.code) | 2 | The Red Balloon, Gallada | 2.4 k | ölçülmedi | — | — | — | — |
| [@dogaakcan](https://www.tiktok.com/@dogaakcan) | 2 | Mahir Lokantası, Maison Mariel | 23.7 k | ölçülmedi | — | — | — | — |
| [@zeynepmuhammedogluu](https://www.tiktok.com/@zeynepmuhammedogluu) | 2 | BİZ İstanbul, Havuş Lokantası | 1.2 k | ölçülmedi | — | — | — | — |
| [@aleyledene](https://www.tiktok.com/@aleyledene) | 2 | Muutto, Sapa İstanbul | 20.4 k | ölçülmedi | — | — | — | — |
| [@istanbulgezilerim](https://www.tiktok.com/@istanbulgezilerim) | 2 | Aila, Sakhalin İstanbul | 29.7 k | ölçülmedi | — | — | — | — |
| [@bir.daha.geliriz](https://www.tiktok.com/@bir.daha.geliriz) | 2 | Pandeli, Havuş Lokantası | 520 | ölçülmedi | — | — | — | — |
| [@orkunistanbulda](https://www.tiktok.com/@orkunistanbulda) | 2 | Tatbak, Yanyalı Fehmi Lokantası | 387 | ölçülmedi | — | — | — | — |
| [@berfkarakus](https://www.tiktok.com/@berfkarakus) | 2 | SADE Beş Denizler Mutfağı, Mürver | 1 k | ölçülmedi | — | — | — | — |
| [@ahmetdegeerree](https://www.tiktok.com/@ahmetdegeerree) | 2 | Tatbak, Sakhalin İstanbul | 50.6 k | ölçülmedi | — | — | — | — |
| [@babymiumiuu](https://www.tiktok.com/@babymiumiuu) | 2 | TURK Fatih Tutak, Gallada | 648 | ölçülmedi | — | — | — | — |
| [@nerdeyizss](https://www.tiktok.com/@nerdeyizss) | 2 | Pandeli, Tatbak | 147 | ölçülmedi | — | — | — | — |
| [@askosusko](https://www.tiktok.com/@askosusko) | 2 | Tatbak, Lokanta 1741 | 5.1 k | ölçülmedi | — | — | — | — |
| [@istanbulwithyildiz](https://www.tiktok.com/@istanbulwithyildiz) | 2 | Pandeli, Kronotrop | 3.6 k | ölçülmedi | — | — | — | — |
| [@nazkocaoglu](https://www.tiktok.com/@nazkocaoglu) | 2 | Karaköy Lokantası, Lokanta Limu | 4.5 k | ölçülmedi | — | — | — | — |
| [@kisnisvesaire](https://www.tiktok.com/@kisnisvesaire) | 2 | Herise İstanbul, Apartıman Yeniköy | 5.2 k | ölçülmedi | — | — | — | — |
| [@ecetkocak](https://www.tiktok.com/@ecetkocak) | 2 | Alaf, Gallada | 3.4 k | ölçülmedi | — | — | — | — |
| [@eatology.tr](https://www.tiktok.com/@eatology.tr) | 2 | Muutto, Göçmen Artisan Bakery | 1.8 k | ölçülmedi | — | — | — | — |
| [@ilaydasjourney](https://www.tiktok.com/@ilaydasjourney) | 2 | Nicole, Neolokal | 718 | ölçülmedi | — | — | — | — |
| [@lemogul](https://www.tiktok.com/@lemogul) | 2 | Araka, AŞEKA | 356 | ölçülmedi | — | — | — | — |
| [@soundbynile](https://www.tiktok.com/@soundbynile) | 2 | Sapa İstanbul, Hane Çikolata Kahve | 1.1 k | ölçülmedi | — | — | — | — |
| [@itsaslyra](https://www.tiktok.com/@itsaslyra) | 2 | Alaf, AŞEKA | 462 | ölçülmedi | — | — | — | — |
| [@asliisdiary](https://www.tiktok.com/@asliisdiary) | 2 | Karaköy Lokantası, Lokanta 1741 | 5.3 k | ölçülmedi | — | — | — | — |
| [@bi.adres](https://www.tiktok.com/@bi.adres) | 2 | BİZ İstanbul, Petra Roasting Co. | 322 | ölçülmedi | — | — | — | — |

## Okuma

- Zevki tutan hesaplar küçük: en çok çapa çeken @gurmerehber 14,5 bin takipçili, videolarının medyanı ~20 bin izlenme. ≥50 bin izlenme eşiği bu hesapların videolarının çoğunu eliyor; eşik `authority-stage.mjs` içinde hesap başına ayarlanabilir yapıldı (`minViews`, varsayılan aynı).
- Şu an İstanbul içeriğinin üçte birini veren @istbucketlist 76 çapadan yalnız 3'ünü çekmiş.
- Önerilen ilk grup (≥3 çapa ya da 2 çapa + tamamı mekan videosu, son 30 günde aktif): @gurmerehber, @abartitesti, @kaankiser, @foodguidee_, @kahverehberi, @ustunecaygider, @gurmoss.tv, @enes, @kisikatesakademi; mevcutlardan @degerlifurkan ve @bi.mekangez'in eski videoları. Hiçbiri henüz `config/authority-creators.json` içine eklenmedi; ürün sahibi profillere bakıp onaylayacak.

