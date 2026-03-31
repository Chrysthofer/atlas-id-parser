# ATLAS Detector ID — Campos Extraíveis por Geometria

Referência completa dos campos decodificados a partir de IDs compactos de 64 bits do detector ATLAS.
Baseado em `IdDictATLAS.xml`, `IdDictTileCalorimeter.xml` e `IdDictLArCalorimeter.xml` (projeto ATLANTIS/CERN).

---

## Estrutura Geral

Os IDs são inteiros sem sinal de 64 bits, com campos empacotados do bit mais significativo para o menos
significativo (MSB-first), a partir do offset 64.

```
bit 63 ──────────────────────────────── bit 32
[ subdet (3) ][ campos específicos do subdetector ][ ...zeros... ]
```

O campo `subdet` (3 bits) identifica o subdetector raiz:

| Índice | Valor `subdet` | Subdetector                      | Suportado |
|--------|---------------|----------------------------------|-----------|
| 0      | 2             | InnerDetector                    | Não       |
| 1      | 4             | LArCalorimeter                   | Sim       |
| 2      | 5             | TileCalorimeter                  | Sim       |
| 3      | 7             | MuonSpectrometer                 | Não       |
| 4      | 10            | Calorimeter (dead material)      | Não       |
| 5      | 11            | LArHighVoltage                   | Não       |
| 6      | 12            | LArElectrode                     | Não       |
| 7      | 13            | ForwardDetectors                 | Não       |

---

## 1. TILECAL — TileCalorimeter (`subdet = 5`)

### Layout de bits

```
Offset  Bits  Campo
64      3     subdet    = 5 (índice 2 no conjunto discreto)
61      3     section
58      4     side
54      8     module
46      6     tower
40      4     sampling
36      2     pmt
34      2     adc
────────────────────────────────────────────────────
Total: 32 bits (metade superior do u64)
```

### Campos decodificados

| Campo      | Bits | Tipo       | Intervalo/Valores | Descrição                                           |
|------------|------|------------|-------------------|-----------------------------------------------------|
| `subdet`   | 3    | discreto   | 5                 | Identifica o TileCalorimeter                        |
| `section`  | 3    | contínuo   | 0 – 4             | Seção do detector (ver tabela abaixo)               |
| `side`     | 4    | contínuo   | -1, +1 (offline)  | Lado η: -1 = C-side (η < 0), +1 = A-side (η > 0)  |
| `module`   | 8    | contínuo   | 0 – 63            | Setor φ (64 módulos cobrindo 2π)                    |
| `tower`    | 6    | contínuo   | 0 – 15            | Índice η dentro do setor                            |
| `sampling` | 4    | contínuo   | 0 – 3             | Camada de amostragem (ver tabela abaixo)            |
| `pmt`      | 2    | contínuo   | 0 – 1             | Índice do fotomultiplicador (PMT)                   |
| `adc`      | 2    | contínuo   | 0 – 1             | Ganho do ADC: 0 = alto ganho, 1 = baixo ganho       |

#### Valores do campo `section`

| Valor | Significado                  |
|-------|------------------------------|
| 0     | Online (canal eletrônico)    |
| 1     | Barrel (barril central)      |
| 2     | Extended-barrel              |
| 3     | ITC / gap scintillator       |
| 4     | Testbeam                     |

#### Valores do campo `sampling` (camadas físicas)

| Valor | Camada                                  |
|-------|-----------------------------------------|
| 0     | Camada A                                |
| 1     | Camada B (BC no barril)                 |
| 2     | Camada D                                |
| 3     | Células E (gap/crack scintillator)      |

### Coordenadas físicas calculadas

| Grandeza | Fórmula                                                   | Resolução        |
|----------|-----------------------------------------------------------|------------------|
| **η**    | `sign(side) × (0.05 + 0.1 × tower)` para barrel/ext-barrel | Δη = 0.1       |
| **φ**    | `(module + 0.5) × 2π / 64`                               | Δφ = 2π/64 ≈ 0.098 rad |

**Casos especiais para ITC (section = 3):**

| tower | Célula | η centro |
|-------|--------|----------|
| 8     | D4     | ±0.95    |
| 9     | C10    | ±1.05    |
| 10    | E1     | ±1.15    |
| 11    | E2     | ±1.25    |
| 13    | E3     | ±1.45    |
| 15    | E4     | ±1.65    |

### Convenção de nomes de células

**Formato:** `<Setor><módulo+1> <camada><torre+1>`

| section | side | Prefixo do setor | Exemplo          |
|---------|------|------------------|------------------|
| 1       | +1   | `LBA`            | `LBA01 A1`       |
| 1       | -1   | `LBC`            | `LBC32 B5`       |
| 2       | +1   | `EBA`            | `EBA01 A11`      |
| 2       | -1   | `EBC`            | `EBC32 B12`      |
| 3       | +1   | `EBA`            | `EBA01 E1`       |
| 3       | -1   | `EBC`            | `EBC01 E2`       |

**Designação das camadas:**
- `sampling=0` → `A{tower+1}` (ex.: A1, A2, …, A10)
- `sampling=1` → `B{tower+1}` (ex.: B1, …, B9)
- `sampling=2` → `D{tower/2}` (ex.: D0, D1, …, D6)
- `sampling=3` → `E1` / `E2` / `E3` / `E4` (tower = 10/11/13/15)

### Notação ATLAS completa

```
5 / section / side / module / tower / sampling / pmt / adc
```

**Exemplo:** `5/1/-1/0/0/0/0/0` → célula `LBC01 A1`, η ≈ -0.05, φ ≈ 0.049 rad

---

## 2. LAr EM — Eletromagnético (`subdet = 4`, `part = ±1`)

### Layout de bits

```
Offset  Bits  Campo
64      3     subdet       = 4
61      3     part         = ±1 (LArEM ou LArEMdisc)
58      3     barrel-endcap
55      2     sampling
53      3     region
50      9     eta
41      8     phi
```

### Campos decodificados

| Campo           | Bits | Tipo     | Intervalo/Valores        | Descrição                                    |
|-----------------|------|----------|--------------------------|----------------------------------------------|
| `subdet`        | 3    | discreto | 4                        | LArCalorimeter                               |
| `part`          | 3    | discreto | -1, +1                   | +1 = LArEM, -1 = LArEMdisc (desconectado)   |
| `barrel-endcap` | 3    | discreto | -3, -2, -1, +1, +2, +3  | Posição geométrica (ver tabela)              |
| `sampling`      | 2    | contínuo | 0 – 3                   | Camada de amostragem                         |
| `region`        | 3    | contínuo | 0 – 5                   | Sub-região dentro da camada                  |
| `eta`           | 9    | contínuo | 0 – 447                 | Índice η                                     |
| `phi`           | 8    | contínuo | 0 – 255                 | Índice φ                                     |

#### Valores do campo `barrel-endcap`

| Valor | Região              | Nome          | Cobertura η     |
|-------|---------------------|---------------|-----------------|
| -3    | Tampa interna C     | EMECC (inner) | -3.2 < η < -2.5 |
| -2    | Tampa externa C     | EMECC         | -2.5 < η < -1.375 |
| -1    | Barril C            | EMBC          | -1.475 < η < 0  |
| +1    | Barril A            | EMBA          | 0 < η < 1.475   |
| +2    | Tampa externa A     | EMECA         | 1.375 < η < 2.5 |
| +3    | Tampa interna A     | EMECA (inner) | 2.5 < η < 3.2   |

#### Valores do campo `sampling`

| Valor | Camada                               |
|-------|--------------------------------------|
| 0     | Pré-amostrador (PS)                  |
| 1     | Strips finas — frente (S1)           |
| 2     | Células médias — meio (S2)           |
| 3     | Células largas — fundo (S3)          |

### Coordenadas físicas (tabela η₀, Δη por região)

#### Barril (`|barrel-endcap| = 1`)

| sampling | region | η₀        | Δη       | n_φ |
|----------|--------|-----------|----------|-----|
| 0        | 0      | 0.0       | 0.025    | 64  |
| 1        | 0      | 0.003125  | 0.003125 | 64  |
| 1        | 1      | 1.4       | 0.025    | 256 |
| 2        | 0      | 0.0       | 0.025    | 256 |
| 2        | 1      | 1.4       | 0.075    | 256 |
| 3        | 0      | 0.0       | 0.05     | 256 |

#### Tampa externa (`|barrel-endcap| = 2`)

| sampling | region | η₀    | Δη       | n_φ |
|----------|--------|-------|----------|-----|
| 0        | 0      | 1.5   | 0.025    | 64  |
| 1        | 0      | 1.375 | 0.05     | 64  |
| 1        | 1      | 1.425 | 0.025    | 64  |
| 1        | 2      | 1.5   | 0.003125 | 64  |
| 1        | 3      | 1.8   | 0.004167 | 64  |
| 1        | 4      | 2.0   | 0.00625  | 64  |
| 1        | 5      | 2.4   | 0.025    | 64  |
| 2        | 0      | 1.375 | 0.05     | 256 |
| 2        | 1      | 1.425 | 0.025    | 256 |
| 3        | 0      | 1.5   | 0.05     | 256 |

#### Tampa interna (`|barrel-endcap| = 3`)

| sampling | region | η₀  | Δη  | n_φ |
|----------|--------|-----|-----|-----|
| 1        | 0      | 2.5 | 0.1 | 64  |
| 2        | 0      | 2.5 | 0.1 | 64  |

**Fórmula:**
```
|η| = η₀ + eta_idx × Δη + Δη/2
η   = sign(barrel-endcap) × |η|
φ   = (phi_idx + 0.5) × 2π / n_φ
```

### Notação ATLAS completa

```
4 / part / barrel-endcap / sampling / region / eta / phi
```

**Exemplo:** `4/1/1/2/0/10/32` → `EMBA s=2 r=0 η=10 φ=32`, η ≈ 0.2875, φ ≈ 3.24 rad

---

## 3. LAr HEC — Hadrônico End-Cap (`subdet = 4`, `part = ±2`)

### Layout de bits

```
Offset  Bits  Campo
64      3     subdet       = 4
61      3     part         = ±2 (LArHEC ou LArHECdisc)
58      1     barrel-endcap
57      2     sampling
55      1     region
54      4     eta
50      6     phi
```

### Campos decodificados

| Campo           | Bits | Tipo     | Intervalo/Valores | Descrição                                       |
|-----------------|------|----------|-------------------|-------------------------------------------------|
| `subdet`        | 3    | discreto | 4                 | LArCalorimeter                                  |
| `part`          | 3    | discreto | -2, +2            | +2 = LArHEC, -2 = LArHECdisc (desconectado)    |
| `barrel-endcap` | 1    | discreto | -2, +2            | +2 = HECA (η > 0), -2 = HECC (η < 0)           |
| `sampling`      | 2    | contínuo | 0 – 3             | Roda e face do HEC (ver tabela)                 |
| `region`        | 1    | contínuo | 0 – 1             | 0 = interna, 1 = externa                        |
| `eta`           | 4    | contínuo | 0 – 9             | Índice η                                        |
| `phi`           | 6    | contínuo | 0 – 63            | Índice φ                                        |

#### Valores do campo `sampling`

| Valor | Camada                         |
|-------|--------------------------------|
| 0     | HEC frente (roda 1, face diant.)|
| 1     | HEC meio (roda 1, face trase.) |
| 2     | HEC fundo (roda 2, face diant.)|
| 3     | HEC traseiro (roda 2, face tras.)|

#### Valores do campo `region`

| Valor | Cobertura η       | n_φ |
|-------|-------------------|-----|
| 0     | 1.5 < \|η\| < 2.5 | 64  |
| 1     | 2.5 < \|η\| < 3.2 | 32  |

### Coordenadas físicas (tabela η₀, Δη)

| sampling | region | η₀  | Δη  |
|----------|--------|-----|-----|
| 0        | 0      | 1.5 | 0.1 |
| 1        | 0      | 1.5 | 0.1 |
| 2        | 0      | 1.6 | 0.1 |
| 3        | 0      | 1.7 | 0.1 |
| 0        | 1      | 2.5 | 0.2 |
| 1        | 1      | 2.5 | 0.2 |
| 2        | 1      | 2.5 | 0.2 |
| 3        | 1      | 2.5 | 0.2 |

**Fórmula:**
```
|η| = η₀ + eta_idx × Δη + Δη/2
η   = sign(barrel-endcap) × |η|
φ   = (phi_idx + 0.5) × 2π / n_φ
```

### Notação ATLAS completa

```
4 / part / barrel-endcap / sampling / region / eta / phi
```

**Exemplo:** `4/2/2/0/0/3/10` → `HECA s=0 r=0 η=3 φ=10`, η ≈ 1.85, φ ≈ 1.08 rad

---

## 4. LAr FCAL — Calorímetro Avançado (`subdet = 4`, `part = ±3`)

### Layout de bits

```
Offset  Bits  Campo
64      3     subdet       = 4
61      3     part         = ±3 (LArFCAL ou LArFCALdisc)
58      1     barrel-endcap
57      2     module
55      6     eta-fcal
49      4     phi-fcal
```

### Campos decodificados

| Campo           | Bits | Tipo     | Intervalo/Valores | Descrição                                         |
|-----------------|------|----------|-------------------|---------------------------------------------------|
| `subdet`        | 3    | discreto | 4                 | LArCalorimeter                                    |
| `part`          | 3    | discreto | -3, +3            | +3 = LArFCAL, -3 = LArFCALdisc (desconectado)   |
| `barrel-endcap` | 1    | discreto | -2, +2            | +2 = FCALA (η > 0), -2 = FCALC (η < 0)           |
| `module`        | 2    | discreto | 1, 2, 3           | Módulo FCAL (ver tabela abaixo)                   |
| `eta-fcal`      | 6    | contínuo | 0 – 63            | Índice η específico do FCAL                       |
| `phi-fcal`      | 4    | contínuo | 0 – 15            | Índice φ específico do FCAL (16 bins)             |

#### Valores do campo `module`

| Valor | Módulo  | Tipo          | Absorvedor    | Cobertura η aprox. |
|-------|---------|---------------|---------------|--------------------|
| 1     | FCAL1   | Eletromagnético | Cobre        | 3.2 < \|η\| < 4.9  |
| 2     | FCAL2   | Hadrônico     | Tungstênio    | 3.2 < \|η\| < 4.9  |
| 3     | FCAL3   | Hadrônico     | Tungstênio    | 3.2 < \|η\| < 4.9  |

### Coordenadas físicas (tabela η₀, Δη)

| module | η₀  | Δη    | n_φ |
|--------|-----|-------|-----|
| 1      | 3.2 | 0.025 | 16  |
| 2      | 3.2 | 0.05  | 16  |
| 3      | 3.2 | 0.1   | 16  |

**Fórmula:**
```
|η| = η₀ + eta_idx × Δη + Δη/2
η   = sign(barrel-endcap) × |η|
φ   = (phi_fcal + 0.5) × 2π / 16
```

### Notação ATLAS completa

```
4 / part / barrel-endcap / module / eta-fcal / phi-fcal
```

**Exemplo:** `4/3/2/1/5/3` → `FCALA m=1 η=5 φ=3`, η ≈ 3.3375, φ ≈ 1.37 rad

---

## 5. Estrutura de Saída (`ParsedId`)

Todos os campos abaixo são produzidos pelo decodificador para cada ID válido:

| Campo       | Tipo    | Descrição                                                     |
|-------------|---------|---------------------------------------------------------------|
| `id`        | String  | ID numérico de 64 bits de entrada (decimal)                  |
| `valid`     | bool    | `true` se a decodificação foi bem-sucedida                   |
| `error`     | String  | Mensagem de erro (vazia se `valid = true`)                   |
| `fields`    | Array   | Lista de `{name, value, label}` para cada campo extraído     |
| `full_id`   | String  | Notação ATLAS com barras: `"5/1/-1/0/0/0/0/0"`              |
| `cell_name` | String  | Nome legível da célula: `"LBC01 A1"`                         |
| `subsystem` | String  | `"TILECAL"`, `"LAr EM"`, `"LAr HEC"` ou `"LAr FCAL"`       |
| `eta`       | f64     | Pseudorapidez física calculada                               |
| `phi`       | f64     | Ângulo azimutal físico em radianos                           |
| `summary`   | String  | Resumo formatado de múltiplas linhas com todos os campos     |

### Estrutura de cada campo (`IdField`)

| Campo   | Tipo   | Descrição                              |
|---------|--------|----------------------------------------|
| `name`  | String | Nome do campo (ex.: `"module"`)        |
| `value` | i32    | Valor numérico decodificado            |
| `label` | String | Descrição legível (ex.: `"A-layer"`)  |

---

## 6. Resumo de Cobertura η por Geometria

| Geometria    | Cobertura \|η\| aprox. | n_φ bins (típico) |
|--------------|------------------------|-------------------|
| TILE Barrel  | 0 – 1.0                | 64                |
| TILE Ext-Barrel | 1.0 – 1.7           | 64                |
| TILE ITC/Gap | 0.95 – 1.65            | 64                |
| LAr EM Barrel | 0 – 1.475             | 64 / 256          |
| LAr EM Endcap outer | 1.375 – 2.5    | 64 / 256          |
| LAr EM Endcap inner | 2.5 – 3.2      | 64                |
| LAr HEC inner | 1.5 – 2.5             | 64                |
| LAr HEC outer | 2.5 – 3.2             | 32                |
| LAr FCAL1    | 3.2 – 4.82             | 16                |
| LAr FCAL2    | 3.2 – 4.82             | 16                |
| LAr FCAL3    | 3.2 – 4.82             | 16                |

---

## 7. Subdetectores Reconhecidos mas Não Decodificados

| subdet | Nome                        | Motivo                                  |
|--------|-----------------------------|-----------------------------------------|
| 2      | InnerDetector               | Não implementado                        |
| 7      | MuonSpectrometer            | Não implementado                        |
| 10     | Calorimeter (dead material) | Não implementado                        |
| 11     | LArHighVoltage              | Não implementado                        |
| 12     | LArElectrode                | Não implementado                        |
| 13     | ForwardDetectors            | Não implementado                        |
| 4 (part=4) | LArOnline               | Reconhecido, retorna erro               |
| 4 (part=5) | LArOnlineCalib          | Reconhecido, retorna erro               |
