# Plants API Contract

**Context**: Presentation (Busca Pública)
**Port**: 3003
**Base URL**: `http://localhost:3003`
**Versão**: 1.0.0
**Data**: 2026-03-04

Contrato das rotas de busca e estatísticas específicas para plantas etnobotânicas.
Todos os endpoints retornam apenas dados de referências com `status: "approved"`.

---

## 1. Busca Avançada de Plantas

### `GET /api/plantas/busca`

Busca plantas com filtros combinados. Retorna JSON paginado com dados desnormalizados (cada registro representa uma planta em uma comunidade).

#### Query Parameters

| Parâmetro | Tipo   | Obrigatório | Descrição |
|-----------|--------|-------------|-----------|
| `origem`  | string | não | Filtrar por origem: `Nativa`, `Exótica`, `Cultivada`, `Naturalizada` |
| `bioma`   | string | não | Filtrar por bioma: `Amazônia`, `Cerrado`, `Mata Atlântica`, `Caatinga`, `Pampa`, `Pantanal` |
| `estado`  | string | não | Nome completo do estado (ex: `São Paulo`) |
| `tipo`    | string | não | Tipo de comunidade (29 categorias do Decreto 8.750/2016) |
| `busca`   | string | não | Texto livre — busca em nome científico e vernacular (case-insensitive, regex) |
| `page`    | number | não | Página (default: `1`) |
| `limit`   | number | não | Resultados por página (default: `20`, máx: `100`) |

#### Exemplo de Request

```
GET /api/plantas/busca?busca=aroeira&bioma=Caatinga&page=1&limit=20
GET /api/plantas/busca?origem=Nativa&estado=Amazonas
GET /api/plantas/busca?tipo=Ribeirinhos&bioma=Amazônia
```

#### Response — 200 OK

```json
{
  "data": [
    {
      "nomeCientifico": ["Myracrodruon urundeuva Allemão"],
      "nomeVernacular": ["aroeira", "aroeira-do-sertão"],
      "tipoUso": ["medicinal"],
      "origem": "Nativa",
      "biomas": ["Caatinga", "Cerrado"],
      "comunidade": "Raizeiros do Mercado de São José",
      "tipoComunidade": "Raizeiros",
      "municipio": "Recife",
      "estado": "Pernambuco",
      "referencia": "Raizeiros e o comércio de plantas medicinais em feiras livres de Pernambuco",
      "ano": 2020,
      "doi": "10.1111/jeb.2020.7712"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "pages": 3
  },
  "filters": {
    "origem": null,
    "bioma": "Caatinga",
    "estado": null,
    "tipo": null,
    "busca": "aroeira"
  }
}
```

#### Campos de cada item em `data`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `nomeCientifico` | string[] | Nomes científicos da planta (pode haver múltiplos) |
| `nomeVernacular` | string[] | Nomes vernaculares / populares |
| `tipoUso` | string[] | Tipos de uso (medicinal, alimentício, etc.) |
| `origem` | string \| null | Origem da espécie (Nativa, Exótica, etc.) |
| `biomas` | string[] \| null | Biomas onde a planta ocorre |
| `comunidade` | string | Nome da comunidade que faz uso da planta |
| `tipoComunidade` | string \| null | Tipo da comunidade (Decreto 8.750/2016) |
| `municipio` | string | Município da comunidade |
| `estado` | string | Estado da comunidade |
| `referencia` | string | Título da referência científica de origem |
| `ano` | number | Ano de publicação da referência |
| `doi` | string \| null | DOI da referência |

#### Lógica de busca (MongoDB Aggregation)

```
approved references
  → $unwind comunidades
  → $match estado / tipo (nível da comunidade)
  → $unwind plantas
  → $match origem / bioma / busca (nível da planta)
  → $project campos desnormalizados
  → $sort nomeCientifico ASC, ano DESC
  → $skip / $limit (paginação)
```

#### Response — 500 Internal Server Error

```json
{ "error": "Erro interno na busca" }
```

---

### `GET /api/plantas/filtros`

Retorna os valores distintos disponíveis para cada filtro, com base nos dados reais aprovados no banco. Útil para popular dropdowns dinamicamente.

#### Query Parameters

Nenhum.

#### Response — 200 OK

```json
{
  "origens": ["Exótica", "Nativa"],
  "biomas": ["Amazônia", "Caatinga", "Cerrado", "Mata Atlântica", "Pantanal"],
  "estados": ["Amazonas", "Bahia", "Ceará", "Mato Grosso do Sul", "Pernambuco"],
  "tipos": ["Caiçaras", "Pescadores artesanais", "Quilombolas", "Ribeirinhos"]
}
```

| Campo | Descrição |
|-------|-----------|
| `origens` | Origens distintas presentes nos dados, ordenadas alfabeticamente |
| `biomas` | Biomas distintos presentes nos dados, ordenados alfabeticamente |
| `estados` | Estados distintos das comunidades, ordenados alfabeticamente |
| `tipos` | Tipos de comunidade presentes nos dados, ordenados alfabeticamente |

**Nota**: Apenas valores de referências `approved` são retornados. Valores `null` ou vazios são filtrados.

---

## 2. Plants Dashboard Statistics API

Todos os endpoints de estatísticas do painel de plantas aceitam os mesmos query parameters de filtro:

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `estado` | string | Nome completo do estado |
| `tipo` | string | Tipo de comunidade |
| `anoInicio` | number | Ano de início do intervalo de publicação |
| `anoFim` | number | Ano de fim do intervalo de publicação |

---

### `GET /painel/plantas/api/stats/summary`

Retorna contagens resumidas para os cards do painel.

#### Response — 200 OK

```json
{
  "total": 87,
  "nativas": 74,
  "exoticas": 8,
  "tiposUso": 12
}
```

| Campo | Descrição |
|-------|-----------|
| `total` | Total de nomes científicos únicos |
| `nativas` | Nomes científicos únicos com `origem: "Nativa"` |
| `exoticas` | Nomes científicos únicos com `origem: "Exótica"` |
| `tiposUso` | Total de tipos de uso distintos presentes nos dados |

**Método de contagem**: Deduplica por nome científico. A mesma espécie em duas comunidades diferentes conta como 1.

---

### `GET /painel/plantas/api/stats/by-origin`

Distribuição de espécies únicas por origem. Usado no Donut Chart.

#### Response — 200 OK

```json
[
  { "origem": "Nativa", "count": 74 },
  { "origem": "Exótica", "count": 8 },
  { "origem": "Cultivada", "count": 2 },
  { "origem": "Não informada", "count": 3 }
]
```

Ordenado por `count` decrescente. Espécies sem `origem` definida aparecem como `"Não informada"`.

---

### `GET /painel/plantas/api/stats/by-use-type`

Contagem de registros de plantas por tipo de uso. Usado no Bar Chart horizontal. **Não deduplica** — conta ocorrências totais (a mesma planta em comunidades diferentes conta separadamente).

#### Response — 200 OK

```json
[
  { "tipoUso": "medicinal", "count": 48 },
  { "tipoUso": "alimentício", "count": 31 },
  { "tipoUso": "econômico", "count": 18 },
  { "tipoUso": "construção", "count": 12 },
  { "tipoUso": "ritual", "count": 7 }
]
```

Ordenado por `count` decrescente. Uma planta com múltiplos `tipoUso` contribui para cada categoria.

---

### `GET /painel/plantas/api/stats/by-biome`

Contagem de registros de plantas por bioma. Usado no Bar Chart. **Não deduplica** — conta ocorrências totais.

#### Response — 200 OK

```json
[
  { "bioma": "Mata Atlântica", "count": 52 },
  { "bioma": "Cerrado", "count": 38 },
  { "bioma": "Caatinga", "count": 24 },
  { "bioma": "Amazônia", "count": 21 },
  { "bioma": "Pantanal", "count": 8 },
  { "bioma": "Pampa", "count": 3 }
]
```

Ordenado por `count` decrescente. Uma planta com múltiplos `biomas` contribui para cada bioma.

---

### `GET /painel/api/stats/plants-by-state`

*(Endpoint compartilhado com o painel geral — reutilizado no painel de plantas)*

Número de espécies únicas por estado. Usado no GeoChart.

#### Response — 200 OK

```json
[
  { "state": "São Paulo", "count": 24 },
  { "state": "Pernambuco", "count": 18 },
  { "state": "Amazonas", "count": 15 }
]
```

#### Query Parameters adicionais

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `tipo` | string | Filtrar por tipo de comunidade |
| `anoInicio` | number | Ano início |
| `anoFim` | number | Ano fim |

---

### `GET /painel/api/stats/top-plants`

*(Endpoint compartilhado com o painel geral — reutilizado no painel de plantas)*

Top N plantas mais citadas.

#### Query Parameters adicionais

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `limit` | number | Número de resultados (default: `10`) |

#### Response — 200 OK

```json
[
  {
    "nomeCientifico": "Attalea speciosa Mart.",
    "nomeVernacular": "babaçu",
    "count": 3,
    "communityCount": 2,
    "referenceCount": 1
  }
]
```

| Campo | Descrição |
|-------|-----------|
| `nomeCientifico` | Nome científico (binômio) |
| `nomeVernacular` | Primeiro nome vernacular associado |
| `count` | Número de ocorrências (em diferentes comunidades/referências) |
| `communityCount` | Número de comunidades distintas que utilizam a planta |
| `referenceCount` | Número de referências científicas distintas que a citam |

Ordenado por `count` decrescente.

---

## 3. Notas de Implementação

### Aggregation Pipeline — Busca de Plantas

A rota `/api/plantas/busca` usa MongoDB Aggregation com desnormalização:

```
$match status: approved
  → $unwind $comunidades
  → $match filtros de comunidade (estado, tipo)
  → $unwind $comunidades.plantas
  → $match filtros de planta (origem, bioma, busca textual $or)
  → $project campos flat
  → $sort { nomeCientifico: 1, ano: -1 }
  → $skip / $limit
```

Pipeline de contagem para paginação executa em paralelo (sem sort/skip/limit).

### Localização dos arquivos

| Arquivo | Descrição |
|---------|-----------|
| `backend/src/contexts/presentation/plantas.js` | Funções `buildPlantQuery` e `buildCountPipeline` |
| `backend/src/contexts/presentation/routes.js` | Registro das rotas `/api/plantas/*` e `/painel/plantas/*` |
| `backend/src/services/statistics.js` | Funções `getPlantsSummary`, `getPlantsByOrigin`, `getPlantsByUseType`, `getPlantsByBiome` |
| `backend/src/contexts/presentation/views/painel-plantas.ejs` | Template da página do painel |
| `backend/src/contexts/presentation/views/partials/plantas-stats-grid.ejs` | Grid de gráficos e cards |
| `backend/src/contexts/presentation/views/partials/plantas-filters.ejs` | Filtros do painel |
| `frontend/src/presentation/scripts/dashboard-plantas.js` | Lógica frontend (Google Charts) |

### Scripts utilitários

| Script | Comando | Descrição |
|--------|---------|-----------|
| `scripts/seed-mock.js` | `node scripts/seed-mock.js [--clear]` | Popula o banco com 10 referências mock realistas |
| `backend/src/scripts/enrich-plantas.js` | `docker exec etnodb-app-dev node backend/src/scripts/enrich-plantas.js` | Enriquece dados com Flora e Funga do Brasil |
| `backend/src/scripts/import-flora-brasil.js` | `docker exec etnodb-app-dev node backend/src/scripts/import-flora-brasil.js` | Importa base de espécies |

**Variável de ambiente**: os scripts usam `MONGO_URI` (consistente com o restante do app).
