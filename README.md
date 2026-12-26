# CDG Airport Live 3D

Protótipo público de visualização 3D do tráfego ADS-B nas proximidades do Aeroporto Paris Charles de Gaulle (LFPG).

## Funcionalidades
- Mapa 3D CesiumJS com base OpenStreetMap.
- Posições ADS-B através de ADSB.lol, consultadas pelo backend Node/Express.
- Atualização automática a cada 8 segundos e cache no servidor.
- Símbolos de aeronaves orientados pelo rumo comunicado.
- Pesquisa, filtros e painel de detalhe.
- Interface adaptada a desktop e dispositivos móveis.

## Instalação local
Requer Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
```

Cria um token Cesium ion em https://ion.cesium.com/tokens e define `VITE_CESIUM_ION_TOKEN` no ficheiro `.env` para ativar a camada de edifícios 3D, quando disponível.

```bash
npm run dev
```

Abre http://localhost:5173. O Vite encaminha os pedidos `/api` para o backend em `localhost:3001`.

## Build e alojamento
`npm run build` cria o frontend em `dist/`. Para produção, é necessário alojar o backend Node/Express num serviço que execute Node e encaminhar `/api` para esse serviço. GitHub Pages, por si só, não executa o backend.

## Limitações conhecidas
- Os eixos de pista são linhas aproximadas, apenas ilustrativas; não são cartas ou geometria operacional oficial.
- A camada de edifícios depende da cobertura do Cesium ion e não garante modelos detalhados de todos os terminais.
- O feed ADS-B não mostra necessariamente todas as aeronaves nem garante cobertura de superfície; a classificação no solo depende dos dados recebidos.
- Esta é uma visualização informativa experimental e não deve ser usada para navegação ou decisões operacionais.

## Fontes e créditos
- CesiumJS: https://cesium.com/platform/cesiumjs/
- OpenStreetMap: https://www.openstreetmap.org/copyright
- ADSB.lol: https://api.adsb.lol/
