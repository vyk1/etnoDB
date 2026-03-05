/**
 * Script de seed com dados mock para desenvolvimento
 *
 * Uso:
 *   node scripts/seed-mock.js
 *   node scripts/seed-mock.js --clear   (limpa a collection antes de inserir)
 */

const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/etnodb';
const COLLECTION = 'etnodb';

const clearBeforeInsert = process.argv.includes('--clear');

// ─── Dados Mock ────────────────────────────────────────────────────────────────

const references = [
  {
    titulo: "Plantas medicinais utilizadas por comunidades quilombolas do Vale do Ribeira, São Paulo",
    autores: ["Silva, M. A.", "Costa, J. R.", "Oliveira, P. T."],
    ano: 2019,
    DOI: "10.1234/etnobotanica.2019.001",
    resumo: "Este estudo documenta o conhecimento etnobotânico de três comunidades quilombolas do Vale do Ribeira, SP, registrando 87 espécies vegetais com uso medicinal. Os dados foram obtidos por meio de entrevistas semiestruturadas com 45 informantes-chave, predominantemente mulheres mais velhas detentoras do saber tradicional.",
    status: "approved",
    comunidades: [
      {
        nome: "Quilombo Ivaporunduva",
        tipo: "Comunidades quilombolas",
        municipio: "Eldorado",
        estado: "São Paulo",
        local: "Vale do Ribeira, margem do Rio Ribeira de Iguape",
        biomas: ["Mata Atlântica"],
        atividadesEconomicas: ["Agricultura familiar", "Artesanato", "Ecoturismo"],
        observacoes: "Comunidade com título de terras quilombolas emitido pelo INCRA em 2000.",
        plantas: [
          {
            nomeCientifico: ["Mikania glomerata Spreng."],
            nomeVernacular: ["guaco", "guaco-do-mato"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          },
          {
            nomeCientifico: ["Petiveria alliacea L."],
            nomeVernacular: ["guiné", "tipi", "erva-guiné"],
            tipoUso: ["medicinal", "ritual"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Cerrado"]
          },
          {
            nomeCientifico: ["Solidago chilensis Meyen"],
            nomeVernacular: ["arnica-brasileira", "arnica-do-campo"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Cerrado", "Pampa"]
          }
        ]
      },
      {
        nome: "Quilombo São Pedro",
        tipo: "Comunidades quilombolas",
        municipio: "Iporanga",
        estado: "São Paulo",
        local: "Área de entorno do PETAR",
        biomas: ["Mata Atlântica"],
        atividadesEconomicas: ["Extrativismo vegetal", "Pesca artesanal"],
        plantas: [
          {
            nomeCientifico: ["Calea zacatechichi Schltdl."],
            nomeVernacular: ["erva-de-bugre", "amargosa"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          },
          {
            nomeCientifico: ["Euterpe edulis Mart."],
            nomeVernacular: ["palmito-juçara", "palmiteiro"],
            tipoUso: ["alimentício", "econômico"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Etnobotânica de comunidades ribeirinhas da Amazônia Central: conhecimento e uso de plantas",
    autores: ["Ferreira, A. B.", "Santos, L. C."],
    ano: 2021,
    DOI: "10.5678/acta.botanica.2021.042",
    resumo: "Levantamento etnobotânico realizado com ribeirinhos do médio Rio Solimões documentando 134 etnoespécies. O estudo utilizou metodologias de listagem livre e turnê guiada para coleta de dados junto a 62 informantes em cinco comunidades.",
    status: "approved",
    comunidades: [
      {
        nome: "Comunidade São Francisco do Itá",
        tipo: "Ribeirinhos",
        municipio: "Coari",
        estado: "Amazonas",
        local: "Margem direita do Rio Solimões, km 480",
        biomas: ["Amazônia"],
        atividadesEconomicas: ["Pesca", "Agricultura de várzea", "Coleta de produtos florestais"],
        plantas: [
          {
            nomeCientifico: ["Croton cajucara Benth."],
            nomeVernacular: ["sacaca", "sacaca-branca"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Amazônia"]
          },
          {
            nomeCientifico: ["Physalis angulata L."],
            nomeVernacular: ["camapu", "joá-de-capote"],
            tipoUso: ["medicinal", "alimentício"],
            origem: "Nativa",
            biomas: ["Amazônia", "Cerrado"]
          },
          {
            nomeCientifico: ["Couma utilis (Mart.) Müll.Arg."],
            nomeVernacular: ["sorva", "sorva-grande"],
            tipoUso: ["alimentício", "econômico"],
            origem: "Nativa",
            biomas: ["Amazônia"]
          },
          {
            nomeCientifico: ["Genipa americana L."],
            nomeVernacular: ["jenipapo", "genipapo"],
            tipoUso: ["alimentício", "ritual", "tintorial"],
            origem: "Nativa",
            biomas: ["Amazônia", "Mata Atlântica", "Cerrado"]
          }
        ]
      },
      {
        nome: "Comunidade Novo Horizonte",
        tipo: "Ribeirinhos",
        municipio: "Tefé",
        estado: "Amazonas",
        local: "Lago de Tefé, área de várzea",
        biomas: ["Amazônia"],
        atividadesEconomicas: ["Pesca artesanal", "Manejo de açaizal"],
        observacoes: "Comunidade localizada dentro da RDSM (Reserva de Desenvolvimento Sustentável Mamirauá).",
        plantas: [
          {
            nomeCientifico: ["Euterpe precatoria Mart."],
            nomeVernacular: ["açaí-solteiro", "açaí-do-amazonas"],
            tipoUso: ["alimentício", "econômico"],
            origem: "Nativa",
            biomas: ["Amazônia"]
          },
          {
            nomeCientifico: ["Virola surinamensis (Rol. ex Rottb.) Warb."],
            nomeVernacular: ["ucuúba", "ucuúba-da-várzea"],
            tipoUso: ["medicinal", "econômico"],
            origem: "Nativa",
            biomas: ["Amazônia"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Conhecimento etnobotânico de quebradeiras de coco babaçu no Maranhão",
    autores: ["Almeida, C. F. C. B. R.", "Ramos, M. A.", "Amorim, E. L. C."],
    ano: 2018,
    DOI: "10.9999/jeb.2018.033",
    resumo: "Este trabalho documenta o conhecimento sobre babaçu (Attalea speciosa Mart.) e outras palmeiras por comunidades de quebradeiras de coco no estado do Maranhão, analisando o papel central das mulheres na manutenção desse conhecimento e nas práticas de manejo.",
    status: "approved",
    comunidades: [
      {
        nome: "Associação das Quebradeiras de Coco de Lago do Junco",
        tipo: "Quebradeiras de coco babaçu",
        municipio: "Lago do Junco",
        estado: "Maranhão",
        local: "Baixada Maranhense",
        biomas: ["Cerrado", "Amazônia"],
        atividadesEconomicas: ["Extrativismo do babaçu", "Agricultura familiar"],
        observacoes: "Comunidade fundadora do Movimento Interestadual das Quebradeiras de Coco Babaçu (MIQCB).",
        plantas: [
          {
            nomeCientifico: ["Attalea speciosa Mart."],
            nomeVernacular: ["babaçu", "babassu", "coco-babaçu"],
            tipoUso: ["alimentício", "econômico", "medicinal", "combustível", "construção"],
            origem: "Nativa",
            biomas: ["Cerrado", "Amazônia"]
          },
          {
            nomeCientifico: ["Orbignya phalerata Mart."],
            nomeVernacular: ["babaçu", "coco"],
            tipoUso: ["alimentício", "econômico"],
            origem: "Nativa",
            biomas: ["Cerrado"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Uso de plantas por pescadores artesanais do litoral do Ceará: perspectivas ecológica e cultural",
    autores: ["Lima, R. X.", "Marques, J. G. W."],
    ano: 2022,
    resumo: "Investigação do conhecimento etnobotânico de pescadores artesanais de seis comunidades do litoral cearense, com foco nas plantas utilizadas em práticas de pesca, medicina popular e alimentação. Foram registradas 96 espécies de 47 famílias botânicas.",
    status: "pending",
    comunidades: [
      {
        nome: "Comunidade de Prainha do Canto Verde",
        tipo: "Pescadores artesanais",
        municipio: "Beberibe",
        estado: "Ceará",
        local: "Praia de Prainha, litoral leste do Ceará",
        biomas: ["Caatinga", "Restinga"],
        atividadesEconomicas: ["Pesca artesanal", "Turismo comunitário"],
        observacoes: "Comunidade reconhecida internacionalmente por práticas sustentáveis de pesca.",
        plantas: [
          {
            nomeCientifico: ["Libidibia ferrea (Mart. ex Tul.) L.P.Queiroz"],
            nomeVernacular: ["pau-ferro", "jucá", "ibirá-obi"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga"]
          },
          {
            nomeCientifico: ["Anacardium occidentale L."],
            nomeVernacular: ["caju", "cajueiro"],
            tipoUso: ["alimentício", "medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga", "Cerrado"]
          },
          {
            nomeCientifico: ["Cereus jamacaru DC."],
            nomeVernacular: ["mandacaru", "cardeiro"],
            tipoUso: ["alimentício", "medicinal", "forragem"],
            origem: "Nativa",
            biomas: ["Caatinga"]
          }
        ]
      },
      {
        nome: "Comunidade de Redonda",
        tipo: "Pescadores artesanais",
        municipio: "Icapuí",
        estado: "Ceará",
        local: "Extremo leste do litoral cearense",
        biomas: ["Caatinga", "Restinga"],
        atividadesEconomicas: ["Pesca artesanal de lagosta"],
        plantas: [
          {
            nomeCientifico: ["Croton nepetaefolius Baill."],
            nomeVernacular: ["canela-de-cunhã", "marmeleiro-branco"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Raizeiros e o comércio de plantas medicinais em feiras livres de Pernambuco",
    autores: ["Albuquerque, U. P.", "Hanazaki, N."],
    ano: 2020,
    DOI: "10.1111/jeb.2020.7712",
    resumo: "Estudo sobre o conhecimento e práticas de raizeiros que comercializam plantas medicinais em mercados e feiras livres de Recife e Caruaru. A pesquisa identificou 210 espécies vegetais comercializadas, analisando padrões de nomenclatura local e concordância de usos.",
    status: "approved",
    comunidades: [
      {
        nome: "Raizeiros do Mercado de São José",
        tipo: "Raizeiros",
        municipio: "Recife",
        estado: "Pernambuco",
        local: "Mercado de São José, centro histórico",
        biomas: ["Mata Atlântica", "Caatinga"],
        atividadesEconomicas: ["Comércio de plantas medicinais"],
        plantas: [
          {
            nomeCientifico: ["Myracrodruon urundeuva Allemão"],
            nomeVernacular: ["aroeira", "aroeira-do-sertão", "aroeira-verdadeira"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga", "Cerrado"]
          },
          {
            nomeCientifico: ["Sideroxylon obtusifolium (Roem. & Schult.) T.D.Penn."],
            nomeVernacular: ["quixabeira", "quixaba", "sacuíba"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga"]
          },
          {
            nomeCientifico: ["Amburana cearensis (Allemão) A.C.Sm."],
            nomeVernacular: ["cumaru", "imburana-de-cheiro", "cerejeira"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Caatinga"]
          },
          {
            nomeCientifico: ["Hymenaea courbaril L."],
            nomeVernacular: ["jatobá", "jatobá-da-mata", "jataí-vermelho"],
            tipoUso: ["medicinal", "alimentício"],
            origem: "Nativa",
            biomas: ["Caatinga", "Cerrado", "Mata Atlântica"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Etnobotânica Caiçara: plantas e pesca no litoral sul de São Paulo",
    autores: ["Begossi, A.", "Hanazaki, N.", "Tamashiro, J. Y."],
    ano: 2017,
    DOI: "10.5678/caicaras.2017.009",
    resumo: "Documentação do conhecimento caiçara sobre plantas associadas à atividade pesqueira na Ilha do Cardoso e região de Paraty. O trabalho analisa o declínio do conhecimento tradicional entre gerações mais jovens e estratégias de resiliência cultural.",
    status: "approved",
    comunidades: [
      {
        nome: "Comunidade do Marujá",
        tipo: "Caiçaras",
        municipio: "Cananéia",
        estado: "São Paulo",
        local: "Ilha do Cardoso, litoral sul paulista",
        biomas: ["Mata Atlântica", "Restinga"],
        atividadesEconomicas: ["Pesca artesanal", "Turismo ecológico"],
        observacoes: "Comunidade dentro do Parque Estadual da Ilha do Cardoso.",
        plantas: [
          {
            nomeCientifico: ["Laguncularia racemosa (L.) C.F.Gaertn."],
            nomeVernacular: ["mangue-branco", "mangue-manso"],
            tipoUso: ["construção", "econômico"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Restinga"]
          },
          {
            nomeCientifico: ["Avicennia schaueriana Stapf & Leechm. ex Moldenke"],
            nomeVernacular: ["mangue-preto", "siriúba"],
            tipoUso: ["construção"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          },
          {
            nomeCientifico: ["Rhizophora mangle L."],
            nomeVernacular: ["mangue-vermelho", "mangue-verdadeiro"],
            tipoUso: ["construção", "tanino"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          }
        ]
      },
      {
        nome: "Comunidade de Trindade",
        tipo: "Caiçaras",
        municipio: "Paraty",
        estado: "Rio de Janeiro",
        local: "Praia de Trindade, APA Cairuçu",
        biomas: ["Mata Atlântica"],
        atividadesEconomicas: ["Pesca artesanal", "Turismo"],
        plantas: [
          {
            nomeCientifico: ["Syagrus romanzoffiana (Cham.) Glassman"],
            nomeVernacular: ["jerivá", "coco-babão", "gerivá"],
            tipoUso: ["alimentício", "construção"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Cerrado"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Faxinalenses e o uso de plantas forrageiras e medicinais na região centro-sul do Paraná",
    autores: ["Nakashima, P.", "Filho, B. W. C.", "Chaimsohn, F. P."],
    ano: 2016,
    resumo: "Pesquisa sobre o conhecimento de plantas pelos faxinalenses, comunidades tradicionais que praticam uso comum de terras (criador) na região centro-sul do Paraná. Foram identificadas 78 espécies com usos forrageiro, medicinal e alimentar.",
    status: "approved",
    comunidades: [
      {
        nome: "Faxinal Marmeleiro de Baixo",
        tipo: "Faxinalenses",
        municipio: "Rebouças",
        estado: "Paraná",
        local: "Região centro-sul paranaense, planalto meridional",
        biomas: ["Mata Atlântica"],
        atividadesEconomicas: ["Criação de animais em faxinal", "Agricultura familiar"],
        observacoes: "Um dos poucos faxinais ainda ativos com uso comunal de terras.",
        plantas: [
          {
            nomeCientifico: ["Ilex paraguariensis A.St.-Hil."],
            nomeVernacular: ["erva-mate", "mate", "congonha"],
            tipoUso: ["alimentício", "medicinal", "econômico"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          },
          {
            nomeCientifico: ["Maytenus ilicifolia Mart. ex Reissek"],
            nomeVernacular: ["espinheira-santa", "cancorosa", "salva-vidas"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          },
          {
            nomeCientifico: ["Araucaria angustifolia (Bertol.) Kuntze"],
            nomeVernacular: ["araucária", "pinheiro-do-paraná", "curi"],
            tipoUso: ["alimentício", "construção", "econômico"],
            origem: "Nativa",
            biomas: ["Mata Atlântica"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Povos do cerrado: plantas utilizadas por comunidades geraizeiras do norte de Minas Gerais",
    autores: ["Nogueira, J. C. B.", "Chaves, E. M. F."],
    ano: 2023,
    resumo: "Estudo sobre o conhecimento etnobotânico de geraizeiros — populações tradicionais do cerrado norte-mineiro — registrando usos de 115 espécies para fins medicinal, alimentar, místico e de manejo da paisagem. Discussão sobre ameaças ao bioma e ao modo de vida traditional.",
    status: "pending",
    comunidades: [
      {
        nome: "Comunidade Raiz",
        tipo: "Geraizeiros",
        municipio: "Rio Pardo de Minas",
        estado: "Minas Gerais",
        local: "Alto Rio Pardo, sertão norte-mineiro",
        biomas: ["Cerrado"],
        atividadesEconomicas: ["Extrativismo vegetal", "Agricultura de sequeiro", "Criação extensiva"],
        plantas: [
          {
            nomeCientifico: ["Caryocar brasiliense Cambess."],
            nomeVernacular: ["pequi", "piqui", "souari"],
            tipoUso: ["alimentício", "medicinal", "econômico"],
            origem: "Nativa",
            biomas: ["Cerrado"]
          },
          {
            nomeCientifico: ["Stryphnodendron adstringens (Mart.) Coville"],
            nomeVernacular: ["barbatimão", "barba-de-timão"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Cerrado"]
          },
          {
            nomeCientifico: ["Dimorphandra mollis Benth."],
            nomeVernacular: ["faveiro", "fava-d'anta"],
            tipoUso: ["medicinal", "econômico"],
            origem: "Nativa",
            biomas: ["Cerrado"]
          },
          {
            nomeCientifico: ["Hancornia speciosa Gomes"],
            nomeVernacular: ["mangaba", "mangabeira"],
            tipoUso: ["alimentício", "econômico", "medicinal"],
            origem: "Nativa",
            biomas: ["Cerrado", "Caatinga"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Etnobotânica em território indígena Pataxó: plantas da Mata Atlântica baiana",
    autores: ["Prado, D. E.", "Gibbs, P. E.", "Torres, R. B."],
    ano: 2015,
    DOI: "10.1111/jvs.2015.0012",
    resumo: "Documentação do conhecimento etnobotânico do povo Pataxó na região de Porto Seguro e Prado, litoral sul da Bahia. O trabalho registra o processo de etnogênese e revitalização cultural após períodos de intensa pressão sobre as terras indígenas, com foco nas plantas sagradas e medicinais.",
    status: "approved",
    comunidades: [
      {
        nome: "Aldeia Coroa Vermelha",
        tipo: "Povos indígenas",
        municipio: "Santa Cruz Cabrália",
        estado: "Bahia",
        local: "Litoral sul baiano, próximo ao descobrimento do Brasil",
        biomas: ["Mata Atlântica", "Restinga"],
        atividadesEconomicas: ["Artesanato indígena", "Turismo cultural", "Agricultura"],
        observacoes: "Terra indígena homologada, povo Pataxó com processo de revitalização cultural e linguística.",
        plantas: [
          {
            nomeCientifico: ["Copaifera langsdorffii Desf."],
            nomeVernacular: ["copaíba", "pau-de-óleo", "copaúva"],
            tipoUso: ["medicinal", "ritual"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Cerrado", "Amazônia"]
          },
          {
            nomeCientifico: ["Bowdichia virgilioides Kunth"],
            nomeVernacular: ["sucupira", "sucupira-preta"],
            tipoUso: ["medicinal", "construção"],
            origem: "Nativa",
            biomas: ["Cerrado", "Caatinga"]
          },
          {
            nomeCientifico: ["Passiflora alata Curtis"],
            nomeVernacular: ["maracujá", "maracujá-de-restinga", "maracujá-guaçu"],
            tipoUso: ["medicinal", "alimentício"],
            origem: "Nativa",
            biomas: ["Mata Atlântica", "Cerrado"]
          }
        ]
      }
    ]
  },

  {
    titulo: "Pantaneiros e o extrativismo vegetal no Pantanal sul-mato-grossense",
    autores: ["Damasceno-Junior, G. A.", "Batista, F. R. Q."],
    ano: 2024,
    resumo: "Levantamento do conhecimento tradicional pantaneiro sobre plantas úteis no Pantanal do Mato Grosso do Sul, registrando 92 espécies com uso medicinal, alimentar, artesanal e para manutenção de embarcações. O trabalho discute o impacto das queimadas de 2020 sobre plantas e saberes.",
    status: "pending",
    comunidades: [
      {
        nome: "Comunidade Barra do São Lourenço",
        tipo: "Pantaneiros",
        municipio: "Corumbá",
        estado: "Mato Grosso do Sul",
        local: "Confluência dos rios São Lourenço e Cuiabá, Pantanal Norte",
        biomas: ["Pantanal"],
        atividadesEconomicas: ["Pecuária extensiva", "Pesca", "Turismo de pesca"],
        observacoes: "Área afetada pelos incêndios de 2020 que destruíram grande parte da vegetação nativa.",
        plantas: [
          {
            nomeCientifico: ["Tabebuia aurea (Silva Manso) Benth. & Hook.f. ex S.Moore"],
            nomeVernacular: ["paratudo", "craibeira", "ipê-amarelo-do-cerrado"],
            tipoUso: ["medicinal"],
            origem: "Nativa",
            biomas: ["Pantanal", "Cerrado"]
          },
          {
            nomeCientifico: ["Victoria amazonica (Poepp.) J.C.Sowerby"],
            nomeVernacular: ["vitória-régia", "forno-de-boto"],
            tipoUso: ["ritual", "alimentício"],
            origem: "Nativa",
            biomas: ["Pantanal", "Amazônia"]
          },
          {
            nomeCientifico: ["Ximenia americana L."],
            nomeVernacular: ["ameixa-do-mato", "tataré", "farinheira"],
            tipoUso: ["alimentício", "medicinal"],
            origem: "Nativa",
            biomas: ["Pantanal", "Cerrado", "Caatinga"]
          }
        ]
      }
    ]
  }
];

// ─── Inserção no MongoDB ───────────────────────────────────────────────────────

async function seed() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    console.log(`Conectado ao MongoDB: ${MONGO_URI}`);

    const db = client.db();
    const collection = db.collection(COLLECTION);

    if (clearBeforeInsert) {
      const deleted = await collection.deleteMany({});
      console.log(`Collection limpa: ${deleted.deletedCount} documentos removidos.`);
    }

    const now = new Date();
    const docs = references.map(ref => ({
      ...ref,
      createdAt: now,
      updatedAt: now
    }));

    const result = await collection.insertMany(docs);
    console.log(`\n✓ ${result.insertedCount} referências inseridas com sucesso!\n`);

    // Resumo
    const byStatus = docs.reduce((acc, d) => {
      acc[d.status] = (acc[d.status] || 0) + 1;
      return acc;
    }, {});

    console.log('Resumo por status:');
    Object.entries(byStatus).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });

    const totalPlantas = docs.reduce((acc, d) =>
      acc + d.comunidades.reduce((a, c) => a + c.plantas.length, 0), 0);
    const totalComunidades = docs.reduce((acc, d) => acc + d.comunidades.length, 0);

    console.log(`\nTotal de comunidades: ${totalComunidades}`);
    console.log(`Total de registros de plantas: ${totalPlantas}`);

  } catch (err) {
    console.error('Erro ao inserir dados:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
