const fs = require('fs');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ShadingType,
  PageBreak
} = require('docx');

const borderSimple = { style: BorderStyle.SINGLE, size: 1, color: "D1D5DB" };

function createCoverPage() {
  return [
    new Paragraph({ spacing: { before: 1800 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "WEB TASARIMI, SATIŞ VE PAZARLAMA",
          bold: true,
          size: 32,
          font: "Calibri",
          color: "1F2937",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "HAFTA 1 - SINIF ÇALIŞMASI",
          bold: true,
          size: 26,
          font: "Calibri",
          color: "4B5563",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Müşteri ve Satış Analizi Ödevi",
          size: 22,
          font: "Calibri",
          color: "6B7280",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 1800 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Proje Adı: ", bold: true, size: 24, font: "Calibri" }),
        new TextRun({ text: "EldeVar", size: 24, font: "Calibri" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 140 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Site Adı: ", bold: true, size: 24, font: "Calibri" }),
        new TextRun({ text: "EldeVar (eldevar.com)", size: 24, font: "Calibri" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 140 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Hazırlayan: ", bold: true, size: 24, font: "Calibri" }),
        new TextRun({ text: "Semih Akkoyun", size: 24, font: "Calibri" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 140 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Okul Numarası: ", bold: true, size: 24, font: "Calibri" }),
        new TextRun({ text: "2513210001", size: 24, font: "Calibri" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    new Paragraph({
      children: [new PageBreak()],
    }),
  ];
}

function qHeading(text) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 26,
        font: "Calibri",
        color: "111827",
      }),
    ],
    spacing: { before: 320, after: 140 },
  });
}

function qSubQuestion(text) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 22,
        font: "Calibri",
        color: "374151",
      }),
    ],
    spacing: { before: 140, after: 60 },
  });
}

function qItem(questionText, answerText) {
  return [
    new Paragraph({
      children: [
        new TextRun({
          text: questionText,
          bold: true,
          size: 22,
          font: "Calibri",
          color: "1F2937",
        }),
      ],
      spacing: { before: 120, after: 40 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Cevap: ",
          bold: true,
          size: 22,
          font: "Calibri",
          color: "1F2937",
        }),
        new TextRun({
          text: answerText,
          size: 22,
          font: "Calibri",
          color: "374151",
        }),
      ],
      spacing: { before: 0, after: 100 },
    }),
  ];
}

function createCompetitorTable(data) {
  const headerRow = new TableRow({
    children: [
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Rakip", bold: true, size: 20, font: "Calibri" })] })],
        width: { size: 1800, type: WidthType.DXA },
        shading: { fill: "F3F4F6", type: ShadingType.CLEAR },
        borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Güçlü Yönü", bold: true, size: 20, font: "Calibri" })] })],
        width: { size: 2500, type: WidthType.DXA },
        shading: { fill: "F3F4F6", type: ShadingType.CLEAR },
        borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Zayıf Yönü", bold: true, size: 20, font: "Calibri" })] })],
        width: { size: 2500, type: WidthType.DXA },
        shading: { fill: "F3F4F6", type: ShadingType.CLEAR },
        borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Biz Ne Yapabiliriz?", bold: true, size: 20, font: "Calibri" })] })],
        width: { size: 2500, type: WidthType.DXA },
        shading: { fill: "F3F4F6", type: ShadingType.CLEAR },
        borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
      }),
    ],
  });

  const rows = [headerRow];
  data.forEach(item => {
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: item.name, bold: true, size: 20, font: "Calibri" })] })],
            width: { size: 1800, type: WidthType.DXA },
            borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: item.strong, size: 20, font: "Calibri" })] })],
            width: { size: 2500, type: WidthType.DXA },
            borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: item.weak, size: 20, font: "Calibri" })] })],
            width: { size: 2500, type: WidthType.DXA },
            borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: item.diff, size: 20, font: "Calibri" })] })],
            width: { size: 2500, type: WidthType.DXA },
            borders: { top: borderSimple, bottom: borderSimple, left: borderSimple, right: borderSimple },
          }),
        ],
      })
    );
  });

  return new Table({
    rows: rows,
    width: { size: 9300, type: WidthType.DXA },
  });
}

async function buildDoc1() {
  const competitors = [
    {
      name: "Dolap",
      strong: "Kullanıcı sayısı çok fazla ve ürün çeşitliliği geniş",
      weak: "Yüksek komisyon kesiyor ve sahte ya da defolu ürün çok çıkıyor",
      diff: "Daha az komisyon alıp her ürünün geçmişini ve durumunu açıkça doğrularız"
    },
    {
      name: "Gardrops",
      strong: "Komisyonsuz satış imkanı ve kargo kolaylığı sunuyor",
      weak: "Uygulaması karışık ve müşteri desteği yetersiz kalıyor",
      diff: "Sade bir tasarımla hızlı canlı destek sağlarız"
    },
    {
      name: "Letgo",
      strong: "Elden hızlı teslimat ve yakın çevreden bulma kolaylığı var",
      weak: "Güvenli ödeme altyapısı yok ve gereksiz tekliflerle vakit kaybettiriyor",
      diff: "Havuz hesapla ödemeyi garantiye alıp güvenli kargo sağlarız"
    }
  ];

  const content = [
    ...createCoverPage(),

    new Paragraph({
      children: [
        new TextRun({
          text: "SINIF ÇALIŞMASI",
          bold: true,
          size: 28,
          font: "Calibri",
          color: "111827",
        }),
      ],
      spacing: { before: 100, after: 60 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Kendi Projenizin Müşteri ve Satış Analizini Yapınız",
          size: 22,
          italic: true,
          font: "Calibri",
          color: "4B5563",
        }),
      ],
      spacing: { before: 0, after: 240 },
    }),

    qHeading("1. Projenizi Tanımlayın"),
    ...qItem("Proje adı:", "EldeVar"),
    ...qItem("Satılan ürün/hizmet:", "Hikayesi ve hatırası olan vintage giyimle nostaljik eşyaların güvenli ikinci el satışı"),
    ...qItem("Projenin amacı:", "İnsanların geçmişi olan kaliteli eşyaları güvenle alıp satmasını sağlamak"),

    qHeading("2. Hedef Kitlenizi Tanımlayın"),
    ...qItem("Yaş aralığı:", "18-35 yaş arası gençler"),
    ...qItem("Meslek / sosyal durum:", "Üniversite öğrencileri ve tasarım ya da sanatla ilgilenen genç çalışanlar"),
    ...qItem("Gelir / bütçe durumu:", "Orta gelirli bütçesini idareli harcayan ve özgün parça arayan kişiler"),
    ...qItem("İlgi alanları:", "Vintage giyim plaklar eski eşyalar fotoğrafçılık ve geri dönüşüm"),
    ...qItem("İnterneti nasıl kullanıyor?:", "Günün çoğunda telefonda ve sosyal medyada takılıyor"),
    ...qItem("Alışveriş davranışı:", "Almadan önce detaylı fotoğraflara ve kullanıcı yorumlarına mutlaka bakar"),

    qHeading("3. Persona Oluşturun"),
    ...qItem("İsim:", "Ece"),
    ...qItem("Yaş:", "22"),
    ...qItem("Meslek:", "Üniversite öğrencisi"),
    ...qItem("Kullandığı cihaz:", "Akıllı telefon"),
    ...qItem("İhtiyacı:", "Mağazalarda bulunmayan nostaljik tarzda bir ceket bulmak"),
    ...qItem("En önemli beklentisi:", "Fotoğrafta gördüğü temizlikte ve sağlam bir ürün teslim almak"),
    ...qItem("En büyük endişesi:", "Ürünün defolu çıkması ya da satıcının güvenilir olmaması"),
    ...qItem("Satın alma davranışı:", "Fiyatları karşılaştırıp diğer alıcıların yorumlarına göre karar verir"),

    qHeading("4. Müşterinin Problemi"),
    ...qItem("Müşterinin çözmeye çalıştığı temel problem nedir?:", "İkinci el sitelerinde güvenilir ve gerçekten kaliteli nostaljik parça bulmakta zorlanması"),

    qHeading("5. Değer Öneriniz"),
    ...qItem("Müşteri neden sizin ürününüzü/hizmetinizi tercih etsin?:", "Her eşyanın geçmiş hikayesini sunmamız ve onay verene kadar parayı güvenli havuz hesapta tutmamız"),

    qHeading("6. Satın Alma Engelleri"),
    qSubQuestion("Müşterinin sizden satın almamasına neden olabilecek en az 5 neden yazınız:"),
    ...qItem("1.", "Ürünün fotoğraftakinden farklı veya kusurlu gelmesinden korkması"),
    ...qItem("2.", "Yeni duyduğu bir siteye kart bilgilerini girmek istememesi"),
    ...qItem("3.", "Kargo süresinin uzamasından veya ürünün yolda hasar görmesinden çekinmesi"),
    ...qItem("4.", "Beğenmediği zaman iade edemeyeceğini düşünmesi"),
    ...qItem("5.", "Fiyatın ikinci el bir eşyaya göre pahalı gelmesi"),

    qHeading("7. Güven Unsurları"),
    qSubQuestion("Bu engelleri ortadan kaldırmak için web sitenizde neler bulunmalıdır?:"),
    ...qItem("1.", "Alıcı onay vermeden satıcıya ödeme yapmayan havuz hesap sistemi"),
    ...qItem("2.", "Ürünün geçmişini ve kondisyonunu açıkça gösteren hatıra kartı"),
    ...qItem("3.", "Önceki alıcıların fotoğraflı yorumları ve onaylı satıcı puanları"),
    ...qItem("4.", "Şeffaf ve kolay iade süreci"),
    ...qItem("5.", "Açık iletişim bilgileri ve sitede canlı destek hattı"),

    qHeading("8. Rakip Analizi"),
    qSubQuestion("En az 3 rakip belirleyiniz:"),
    createCompetitorTable(competitors),

    qHeading("9. Müşteri Sizi Nasıl Bulacak?"),
    qSubQuestion("En az 3 kanal belirleyiniz:"),
    ...qItem("1.", "Üniversite panolarına ve kafelere asılan ürün afişlerindeki karekodları telefonla okutarak siteye ulaşırlar"),
    ...qItem("2.", "Öğrencilerin ve vintage meraklılarının bulunduğu WhatsApp alım satım gruplarında paylaşılan ürün linkleriyle gelirler"),
    ...qItem("3.", "Gençlerin giyim tarzını araştıran ödüllü anket linkleri ve indirim kuponları sayesinde sitemizi keşfederler"),

    qHeading("10. Müşteri Yolculuğunuzu Oluşturun"),
    qSubQuestion("Kendi projenize göre aşağıdaki süreci düzenleyiniz:"),
    ...qItem("Müşteri ihtiyacı:", "Farklı ve nostaljik bir giysi arayışı"),
    ...qItem(".................... (Keşfetme):", "Afişteki karekodu okutup ya da WhatsApp grubundaki linki görüp beğenme"),
    ...qItem(".................... (Merak):", "Ürünün hikayesini ve fiyatını öğrenmek isteme"),
    ...qItem("Web sitesine giriş:", "EldeVar sitesine girip ilgili kategoriyi gezme"),
    ...qItem(".................... (Ürünü inceleme):", "Ürünün hatıra geçmişini fotoğraflarını ve satıcı puanını okuma"),
    ...qItem(".................... (Karşılaştırma):", "Diğer sitelerdeki fiyatlarla kıyaslayıp teklif verme"),
    ...qItem("Satın alma / işlem:", "Havuz hesap güvencesiyle siparişi tamamlama"),
    ...qItem(".................... (Teslimat ve onay):", "Kargoyu alıp denedikten sonra siteden onay verme"),

    qHeading("DERS SONU SORUSU"),
    ...qItem(
      "Aşağıdaki soruyu tek cümleyle cevaplayınız: Benim projemde müşteri kimdir, hangi problemi vardır ve neden benim web sitemi tercih etmelidir?",
      "Projemde müşteri kaliteli ve nostaljik parça arayan genç kullanıcıdır problemi ikinci elde sahte ya da defolu ürünle karşılaşma korkusudur sitemizi tercih etme nedeni ise her eşyanın geçmiş hikayesini bilerek havuz sistemiyle güvenle alışveriş yapabilmesidir"
    ),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children: content,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync("EldeVar_Sinif_Calismasi_Semih_Akkoyun.docx", buffer);
  console.log("Doc 1 generated successfully with new channels.");
}

async function buildDoc2() {
  const competitorsAlt = [
    {
      name: "Dolap",
      strong: "Marka bilinirliği yüksek ve ilan sayısı oldukça çok",
      weak: "Komisyon oranları fazla ve sorunlu ürün iadesi uğraştırıyor",
      diff: "Daha adil komisyon alıp her ürünün durumunu açıkça listeleriz"
    },
    {
      name: "Gardrops",
      strong: "Alıcı ve satıcıdan komisyon almaması avantaj sağlıyor",
      weak: "Arayüzü biraz hantal ve canlı desteğe ulaşmak zor",
      diff: "Kullanımı kolay hızlı bir site yapıp anında yardım sağlarız"
    },
    {
      name: "Letgo / Sahibinden",
      strong: "Geniş bir kullanıcı kitlesine hitap ediyor",
      weak: "İkinci el giyside güvensiz ortam var ve sahte ürün çıkabiliyor",
      diff: "Ödemeyi havuz hesapta koruyarak güvenli kargoyla göndeririz"
    }
  ];

  const contentAlt = [
    new Paragraph({
      children: [
        new TextRun({
          text: "SINIF ÇALIŞMASI",
          bold: true,
          size: 28,
          font: "Calibri",
          color: "111827",
        }),
      ],
      spacing: { before: 60, after: 60 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Kendi Projenizin Müşteri ve Satış Analizini Yapınız",
          size: 22,
          italic: true,
          font: "Calibri",
          color: "4B5563",
        }),
      ],
      spacing: { before: 0, after: 240 },
    }),

    qHeading("1. Projenizi Tanımlayın"),
    ...qItem("Proje adı:", "EldeVar"),
    ...qItem("Satılan ürün/hizmet:", "Anısı ve yaşanmışlığı olan vintage kıyafetlerle nostaljik eşyaların ikinci el satışı"),
    ...qItem("Projenin amacı:", "Hikayesi olan eski eşyaları değerini bilen yeni sahipleriyle güvenle buluşturmak"),

    qHeading("2. Hedef Kitlenizi Tanımlayın"),
    ...qItem("Yaş aralığı:", "18-35 yaş grubu"),
    ...qItem("Meslek / sosyal durum:", "Üniversite okuyan gençler ve tasarım sanat işleriyle uğraşanlar"),
    ...qItem("Gelir / bütçe durumu:", "Orta seviye bütçesi olan ve fabrikasyon yerine özel eşya sevenler"),
    ...qItem("İlgi alanları:", "Retro giyim eski plaklar nostaljik objeler ve sürdürülebilir yaşam"),
    ...qItem("İnterneti nasıl kullanıyor?:", "Çoğunlukla telefondan sosyal medya ve ikinci el platformlarında geziyor"),
    ...qItem("Alışveriş davranışı:", "Ürün açıklamalarını fotoğrafları ve satıcı puanlarını iyice inceler"),

    qHeading("3. Persona Oluşturun"),
    ...qItem("İsim:", "Mert"),
    ...qItem("Yaş:", "23"),
    ...qItem("Meslek:", "Grafik tasarım öğrencisi"),
    ...qItem("Kullandığı cihaz:", "Akıllı telefon"),
    ...qItem("İhtiyacı:", "Piyasada kolay bulunmayan 90lar tarzı retro bir ceket almak"),
    ...qItem("En önemli beklentisi:", "Ürünün fotoğrafta göründüğü gibi temiz ve eksiksiz gelmesi"),
    ...qItem("En büyük endişesi:", "Parayı ödedikten sonra ürünün hasarlı çıkması veya iade edememek"),
    ...qItem("Satın alma davranışı:", "Güven veren ve olumlu yorumları olan satıcıları tercih eder"),

    qHeading("4. Müşterinin Problemi"),
    ...qItem("Müşterinin çözmeye çalıştığı temel problem nedir?:", "İkinci el alışverişte satıcıya güvenememek ve ürünün gerçek durumunu tam bilememek"),

    qHeading("5. Değer Öneriniz"),
    ...qItem("Müşteri neden sizin ürününüzü/hizmetinizi tercih etsin?:", "Eşyaların geçmiş hikayesini şeffafça paylaşmamız ve alıcı onaylayana kadar ödemeyi havuzda bekletmemiz"),

    qHeading("6. Satın Alma Engelleri"),
    qSubQuestion("Müşterinin sizden satın almamasına neden olabilecek en az 5 neden yazınız:"),
    ...qItem("1.", "Ürünün eline ulaştığında beklediği gibi çıkmayacağı korkusu"),
    ...qItem("2.", "Siteyi ilk defa gördüğü için alışveriş yapmaktan çekinmesi"),
    ...qItem("3.", "Sorun yaşarsa iade edemeyeceğini düşünmesi"),
    ...qItem("4.", "Kargo ücretinin yüksek gelmesi veya teslimatın gecikmesi"),
    ...qItem("5.", "Satıcıyla doğrudan sağlıklı iletişim kuramamaktan endişelenmesi"),

    qHeading("7. Güven Unsurları"),
    qSubQuestion("Bu engelleri ortadan kaldırmak için web sitenizde neler bulunmalıdır?:"),
    ...qItem("1.", "Alıcı ürünü teslim alıp onaylayana kadar parayı aktarmayan havuz hesap"),
    ...qItem("2.", "Ürünün durumunu ve önceki sahibinin notunu gösteren hatıra belgesi"),
    ...qItem("3.", "Gerçek alıcıların yazdığı fotoğraflı yorumlar ve satıcı puanı"),
    ...qItem("4.", "Kolay ve güvenceli iade hakkı"),
    ...qItem("5.", "Sitede yer alan açık iletişim numaraları ve canlı destek bölümü"),

    qHeading("8. Rakip Analizi"),
    qSubQuestion("En az 3 rakip belirleyiniz:"),
    createCompetitorTable(competitorsAlt),

    qHeading("9. Müşteri Sizi Nasıl Bulacak?"),
    qSubQuestion("En az 3 kanal belirleyiniz:"),
    ...qItem("1.", "Vintage butiklere ve kampüs kütüphanelerine asılan tanıtım afişlerindeki karekodu taratarak bulurlar"),
    ...qItem("2.", "Üniversite yurt ve öğrenci kulüplerinin WhatsApp gruplarında paylaşılan doğrudan güvenli ilan linkleriyle gelirler"),
    ...qItem("3.", "Gençlerin ikinci el alışkanlıklarını ölçen online anket formlarının sonundaki hediye çeki linkiyle siteye giriş yaparlar"),

    qHeading("10. Müşteri Yolculuğunuzu Oluşturun"),
    qSubQuestion("Kendi projenize göre aşağıdaki süreci düzenleyiniz:"),
    ...qItem("Müşteri ihtiyacı:", "Özgün ve nostaljik bir parça bulma isteği"),
    ...qItem(".................... (Keşfetme):", "Afişteki karekoddan veya WhatsApp grubundaki linkten ürünü görüp beğenme"),
    ...qItem(".................... (Merak):", "Ürünün fiyatına ve geçmiş hikayesine bakmak isteme"),
    ...qItem("Web sitesine giriş:", "EldeVar web sitesine gelip kategori seçme"),
    ...qItem(".................... (Ürünü inceleme):", "Fotoğraflara bakıp satıcı yorumlarını ve hatıra notunu okuma"),
    ...qItem(".................... (Karşılaştırma):", "Benzer ürünlerle kıyaslayıp teklif verme veya sepete atma"),
    ...qItem("Satın alma / işlem:", "Havuz hesaplı güvenli ödeme yaparak siparişi tamamlama"),
    ...qItem(".................... (Teslimat ve onay):", "Ürün gelince inceleyip onay vererek işlemi bitirme"),

    qHeading("DERS SONU SORUSU"),
    ...qItem(
      "Aşağıdaki soruyu tek cümleyle cevaplayınız: Benim projemde müşteri kimdir, hangi problemi vardır ve neden benim web sitemi tercih etmelidir?",
      "Projemin müşterisi özgün retro eşya arayan genç kitle problemi ikinci eldeki güvensizlik ve kalitesiz ürünler sitemizi seçme nedeni ise hikayesi olan ürünleri güvenli havuz hesabıyla sıfır riskle alabilmesidir"
    ),
  ];

  const docAlt = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children: contentAlt,
      },
    ],
  });

  const bufferAlt = await Packer.toBuffer(docAlt);
  fs.writeFileSync("EldeVar_Sinif_Calismasi_Alternatif.docx", bufferAlt);
  console.log("Doc 2 generated successfully with new channels.");
}

async function run() {
  await buildDoc1();
  await buildDoc2();
}

run().catch(console.error);
