# GCP Logs Viewer

Visualizador de logs da Google Cloud Platform (GCP) em uma interface web minimalista e intuitiva.

## Funcionalidades

- **Importação de logs** — Importe arquivos JSON de logs exportados da GCP via botão ou arrastar e soltar (drag-and-drop).
- **Remoção de logs** — Limpe os logs carregados com um clique.
- **Listagem resumida** — Cada log exibe:
  - Ícone de gravidade (INFO, ERROR, WARNING, DEBUG, CRITICAL, etc.)
  - Timestamp formatado (`DD-MM-YYYY HH:mm:ss:ms`)
  - Badge com o nome do container/recurso (e.g. `pubsub`, `ws`, `api`)
  - Resumo do payload
- **Detalhes expansíveis** — Clique em um log para expandir e ver todos os campos. Objetos aninhados são exibidos colapsados e podem ser expandidos individualmente.
- **Busca por texto** — Filtre logs em tempo real digitando no campo de busca. Os termos encontrados são destacados nos resultados.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| **HTML** | Estrutura da página |
| **TypeScript** | Lógica da aplicação |
| **Tailwind CSS 3** | Estilização |
| **Vite 5** | Bundler e dev server |
| **Lucide** | Ícones |

## Estrutura do Projeto

```
gcp-logs-viewer/
├── index.html              # Página principal (header, toolbar, tabela, drop zone)
├── src/
│   ├── main.ts             # Entry point: importação, busca, drag-and-drop, limpeza
│   ├── renderer.ts         # Renderização dos logs, detalhes expansíveis, objetos colapsáveis
│   ├── icons.ts            # Ícones Lucide por nível de gravidade
│   ├── formatter.ts        # Formatação de timestamps e extração de nomes de containers
│   ├── types.ts            # Tipos TypeScript (GCPLogEntry, SeverityLevel)
│   └── style.css           # Tailwind directives e estilos customizados
├── tailwind.config.js
├── tsconfig.json
├── postcss.config.js
└── package.json
```

## Como Executar

### Pré-requisitos

- Node.js >= 20

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:5173` no navegador.

### Build de Produção

```bash
npm run build
```

Os arquivos gerados estarão em `dist/`.

## Formato de Log Esperado

O arquivo JSON importado deve ser um array de objetos no formato padrão de logs da GCP:

```json
[
  {
    "textPayload": "INFO 2026-03-31 12:38:46,794 ...",
    "insertId": "abc123",
    "resource": {
      "type": "k8s_container",
      "labels": {
        "container_name": "pubsub",
        "pod_name": "app-pubsub-796ddf6469-7mgfx",
        "project_id": "my-project",
        "cluster_name": "my-cluster",
        "namespace_name": "my-namespace",
        "location": "us-central1"
      }
    },
    "timestamp": "2026-03-31T12:38:46.795222625Z",
    "severity": "INFO",
    "labels": { ... },
    "logName": "projects/my-project/logs/stdout",
    "receiveTimestamp": "2026-03-31T12:38:51.003372374Z"
  }
]
```

## Níveis de Gravidade Suportados

| Nível | Ícone | Cor |
|---|---|---|
| DEFAULT | HelpCircle | Cinza |
| DEBUG | Bug | Cinza claro |
| INFO | Info | Azul |
| NOTICE | CircleDot | Azul |
| WARNING | AlertTriangle | Amarelo |
| ERROR | XCircle | Vermelho |
| CRITICAL | Flame | Vermelho escuro |
| ALERT | Bell | Vermelho escuro |
| EMERGENCY | AlertOctagon | Vermelho escuro |
