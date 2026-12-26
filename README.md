# CDG Airport Live 3D

Protótipo público de visualização 3D do tráfego ADS-B nas proximidades do Aeroporto Paris Charles de Gaulle (LFPG).

## Funcionalidades
- Mapa 3D CesiumJS com base OpenStreetMap.
- Posições de voo através do proxy Cloudflare ligado ao OpenSky (fonte principal), com ADSB.lol como alternativa automática.
- Atualização automática a cada 8 segundos e cache no servidor.\n- Identificação da fonte ativa no mapa e fallback automático quando o OpenSky está indisponível.
- Símbolos de aeronaves orientados pelo rumo comunicado.
- Pesquisa, filtros e painel de detalhe.
- Interface adaptada a desktop e dispositivos móveis.

## Publicar no Render
O repositório inclui `render.yaml` para criar um único serviço web no Render (frontend e API no mesmo processo).

1. Abre https://render.com/deploy?repo=https://github.com/SwiFT1998/cdg-airport-live-3d
2. Liga a tua conta GitHub ao Render, se ainda não estiver ligada, e autoriza acesso a este repositório.
3. Confirma a criação do serviço `cdg-airport-live-3d`. O Render instala dependências, compila o frontend e inicia o servidor.
4. Quando o serviço estiver criado, abre o URL `onrender.com` indicado no painel.

O serviço está configurado no plano gratuito. No plano gratuito, o serviço pode entrar em suspensão após inatividade e demorar a arrancar no primeiro acesso.

### Token Cesium ion (opcional, recomendado)
Para carregar edifícios 3D quando existirem dados disponíveis:
1. Cria um token em https://ion.cesium.com/tokens.
2. No Render, abre o serviço e vai a **Environment**.
3. Define `VITE_CESIUM_ION_TOKEN` com o token.
4. Faz um novo deploy para o token ficar incluído no build do frontend.

A aplicação funciona sem este token, mas sem a camada de edifícios 3D.

## Executar localmente
Requer Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
npm run dev
```

Abre http://localhost:5173. O Vite encaminha os pedidos `/api` para o backend em `localhost:3001`.

## Limitações conhecidas
- Os eixos de pista são linhas aproximadas, apenas ilustrativas; não são cartas ou geometria operacional oficial.
- A camada de edifícios depende da cobertura do Cesium ion e não garante modelos detalhados de todos os terminais.
- O feed ADS-B não mostra necessariamente todas as aeronaves nem garante cobertura de superfície; a classificação no solo depende dos dados recebidos.
- Esta é uma visualização informativa experimental e não deve ser usada para navegação ou decisões operacionais.

## Fontes e créditos
- CesiumJS: https://cesium.com/platform/cesiumjs/
- OpenStreetMap: https://www.openstreetmap.org/copyright
- OpenSky Network: https://opensky-network.org/\n- Proxy Cloudflare configurado na conta do projeto.\n- ADSB.lol (fallback): https://api.adsb.lol/
