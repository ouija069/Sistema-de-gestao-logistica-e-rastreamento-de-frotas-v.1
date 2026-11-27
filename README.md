<<<<<<< HEAD
# Sistema-de-gestao-logistica-e-rastreamento-de-frotas-v.1
Sistema web para gestão logística e rastreamento de frotas portuárias e de mineração, com dashboard de KPIs, mapa, janelas operacionais, manutenção preventiva e controle RBAC. React, TypeScript, Spring Boot, PostgreSQL e Leaflet.
=======
# PortoLog

Sistema demonstrativo de gestão logística e rastreamento de frotas para operações portuárias e de mineração. O projeto reúne uma aplicação web em React, uma API REST em Java/Spring Boot e persistência PostgreSQL. Toda a interface e documentação estão em português do Brasil.

> O painel inicia com dados demonstrativos para portfólio. As posições no mapa são coordenadas de exemplo na região do Porto de Santos; não representam telemetria de veículos reais.

## Funcionalidades

- Dashboard de operação com frota disponível, tempo médio de espera, ocupação do pátio e janelas do turno.
- Gráfico de movimentações por hora e central de alertas para janelas atrasadas e revisões próximas por quilometragem.
- Mapa interativo Leaflet com mapas-base do OpenStreetMap, sem chave de Google Maps.
- Cadastro e pesquisa de caminhões, ativos mineradores e embarcações.
- Agendamento de janelas de carga, descarga e inspeção, com status operacional.
- Controle de manutenção preventiva por prazo e odômetro.
- Demonstração de papéis Administrador, Operador de pátio e Motorista.
- API Java com validação, autenticação HTTP Basic, autorização por papel e armazenamento relacional.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Interface | React 18, TypeScript, Vite, Recharts, Lucide |
| Mapa | Leaflet, React Leaflet e tiles OpenStreetMap |
| API | Java 21, Spring Boot 3.4, Spring Web, Spring Security, Spring Data JPA |
| Banco | PostgreSQL 16 |
| Ambiente local | Docker Compose (somente para o PostgreSQL) |

As bibliotecas utilizadas são gratuitas e de código aberto. O OpenStreetMap não exige chave, mas seus tiles públicos têm política de uso e não devem ser tratados como infraestrutura ilimitada de produção. Google Maps não é usado. Não há assinatura ou serviço pago obrigatório.

## Arquitetura

```text
Navegador
  └── React + TypeScript (Vite, porta 5173)
       ├── Leaflet → tiles OpenStreetMap
       └── REST / JSON + HTTP Basic
            └── Spring Boot (porta 8080)
                 ├── API/controllers → regras e autorização por papel
                 ├── Spring Data JPA → entidades e repositórios
                 └── PostgreSQL (porta 5432)
```

O repositório está organizado por responsabilidade:

```text
src/                         Interface React e estilos
backend/src/main/java/...    API, configuração, domínio e repositórios
backend/src/main/resources/  Configuração da aplicação
docker-compose.yml           PostgreSQL local com volume persistente
```

## Pré-requisitos

- Node.js 20 ou superior (neste ambiente: Node.js 26.13.1 e npm 11.20.0).
- JDK 21 (neste ambiente: Eclipse Temurin 21.0.13.1).
- Apache Maven 3.9 ou superior (neste ambiente: Maven 3.9.9 instalado em `%USERPROFILE%\Tools`).
- Docker Desktop com o comando `docker compose` disponível, ou PostgreSQL 16 instalado localmente.

Confira as instalações em um terminal:

```powershell
node --version
npm --version
java -version
mvn --version
docker compose version
```

## Executar localmente

Abra dois terminais na raiz do projeto.

1. Inicie o PostgreSQL:

```powershell
docker compose up -d postgres
```

O banco local usa `portolog` como banco e usuário, e `portolog_dev` como senha. Esses valores são apenas para desenvolvimento e estão versionados intencionalmente para facilitar a demonstração. Não os reutilize em produção.

2. Inicie a API:

```powershell
cd backend
mvn spring-boot:run
```

A API ficará em `http://localhost:8080`. Na primeira execução, cria as tabelas via JPA e popula o banco vazio com dados demonstrativos.

Se Maven não estiver registrado no PATH, use a instalação local confirmada neste ambiente:

```powershell
& "$env:USERPROFILE\Tools\apache-maven-3.9.9\bin\mvn.cmd" test
& "$env:USERPROFILE\Tools\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
```

Execute os comandos dentro da pasta `backend`.

3. Inicie o frontend, em outro terminal na raiz:

```powershell
npm install
npm run dev
```

Abra `http://localhost:5173` no navegador. Quando a API estiver disponível, a interface carrega frota, janelas e manutenções do PostgreSQL pela API. Os cadastros feitos no painel e as mudanças de status das janelas são enviados ao backend. O seletor “Visualizar como” usa as contas demonstrativas correspondentes para que seja possível conferir as permissões. Sem a API, a tela continua disponível com dados locais de demonstração e indica “Modo demonstração” no rodapé.

Para gerar os arquivos estáticos do frontend:

```powershell
npm run build
```

Para compilar e executar testes Java:

```powershell
cd backend
mvn test
```

## Acessos demonstrativos da API

O backend cria usuários em memória para desenvolvimento:

| Papel | Usuário | Senha |
| --- | --- | --- |
| Administrador | `admin` | `admin123` |
| Operador de pátio | `operador` | `operador123` |
| Motorista | `motorista` | `motorista123` |

Exemplo de consulta autenticada:

```powershell
curl.exe -u admin:admin123 http://localhost:8080/api/vehicles
```

Essas contas e senhas são exclusivamente didáticas. Não use HTTP Basic sem TLS em produção, não mantenha usuários em memória e não reutilize as senhas. Uma implantação real precisa de gestão de identidade, senhas armazenadas com segurança, HTTPS, auditoria e política de sessão/token.

## Endpoints da API

| Método | Endpoint | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/vehicles` | Todos os papéis | Lista ativos |
| `POST` | `/api/vehicles` | Admin, Operador | Cadastra ativo |
| `PUT` | `/api/vehicles/{id}` | Admin, Operador | Atualiza ativo |
| `PATCH` | `/api/vehicles/{id}/location` | Todos os papéis | Recebe latitude e longitude |
| `GET` | `/api/windows` | Todos os papéis | Lista janelas |
| `POST` | `/api/windows` | Admin, Operador | Agenda janela |
| `PATCH` | `/api/windows/{id}/status` | Todos os papéis | Atualiza status operacional permitido |
| `GET` | `/api/maintenances` | Todos os papéis | Lista manutenções |
| `PATCH` | `/api/maintenances/{id}/status` | Admin, Operador | Atualiza status de manutenção |

As rotas GET exigem autenticação. O papel Motorista pode consultar, enviar posição e atualizar status de janela, mas não pode cadastrar ativos, agendar janelas nem alterar manutenção. O Administrador e o Operador podem executar tarefas administrativas e operacionais.

## Rastreamento e alertas

O mapa mostra localizações armazenadas no registro do veículo. O endpoint `PATCH /api/vehicles/{id}/location` aceita atualizações de latitude/longitude e permite integrar futuramente um app do motorista ou um dispositivo de telemetria. A API atual não coleta GPS, não calcula uma rota entre origem e destino e não transmite posição em tempo real por WebSocket. Para produção, seria necessário integrar dispositivos/GPS, definir frequência e retenção, validar qualidade do sinal e implementar autorização por veículo.

Os dados do dashboard, do gráfico de fluxo e os avisos continuam sendo indicadores demonstrativos calculados no frontend; a API ainda não fornece agregações de KPI nem regras agendadas de alertas. A tela consulta os registros operacionais da API, mas não sincroniza os indicadores como métricas calculadas pelo servidor. O rastreamento no mapa reflete as coordenadas persistidas no cadastro e não uma transmissão GPS contínua.

## Observações para produção

- Substitua as credenciais de desenvolvimento e configure segredos fora do repositório.
- Use migrações versionadas (por exemplo, Flyway) em vez de `ddl-auto=update`.
- Implemente persistência de usuários e autenticação robusta com TLS, auditoria e gestão de sessões.
- Faça associação relacional entre janela, veículo, motorista, terminal e ordem de manutenção, em vez dos campos textuais demonstrativos atuais.
- Configure backup/recuperação do PostgreSQL, monitoramento, logs e política de retenção de localização.
- Respeite a política de uso e atribuição do OpenStreetMap; para tráfego elevado, avalie hospedar tiles ou escolher um provedor compatível, sem assumir disponibilidade ilimitada dos servidores comunitários.
- O seletor de papel envia as credenciais de demonstração da API; o servidor aplica a autorização real. Não use essas credenciais nem HTTP Basic sem TLS em produção.

## Licença e custos

As dependências de software são gratuitas para uso conforme as respectivas licenças. O PostgreSQL e o OpenStreetMap não exigem cobrança ou chave para esta demonstração. Custos de hospedagem, conectividade, dispositivos GPS ou operação em escala dependem da infraestrutura escolhida pelo responsável pelo projeto.
>>>>>>> 66ecdc6 (Primeira versão do PortoLog)
