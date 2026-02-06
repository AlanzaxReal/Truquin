# 🃏 Truco Multiplayer 3v3 - Layout Hexagonal

Jogo de Truco Paulista online para 6 jogadores (3v3) com servidor Node.js e Socket.IO.

## 🎮 Características

- ✅ **Layout Hexagonal** - 6 jogadores posicionados em vértices de um hexágono
- ✅ **Nicks Visíveis** - Nome de cada jogador próximo à sua posição
- ✅ **Cartas Escondidas** - Jogadores não veem as cartas dos outros (verso virado)
- ✅ **Suas Cartas Visíveis** - Você vê suas próprias cartas normalmente
- ✅ **Jogar Escondido** - Botão para jogar carta virada para baixo
- ✅ **Manilha Visível** - Carta manilha sempre visível no canto da mesa
- ✅ **Nome nas Cartas Jogadas** - Nome do jogador aparece embaixo de cada carta na mesa
- ✅ **Primeira rodada visível** - Cartas dos adversários ficam viradas para cima apenas na primeira rodada
- ✅ **Começa valendo 3 pontos** - Sistema completo de truco (3 → 6 → 9 → 12)
- ✅ **Multiplayer em tempo real**
- ✅ **Código de sala para amigos**

## 📋 Pré-requisitos

- Node.js (versão 14 ou superior)
- npm (vem com o Node.js)

## 🚀 Como Instalar e Rodar

### 1. Instalar Node.js

Se você não tem Node.js instalado:

**Windows/Mac:**
- Baixe em: https://nodejs.org/
- Instale a versão LTS (recomendada)

**Linux:**
```bash
sudo apt update
sudo apt install nodejs npm
```

### 2. Instalar Dependências

No terminal, navegue até a pasta do projeto e execute:

```bash
npm install
```

### 3. Iniciar o Servidor

```bash
npm start
```

O servidor vai iniciar na porta 3000.

### 4. Acessar o Jogo

Abra o navegador e acesse:
```
http://localhost:3000
```

## 🌐 Como Jogar com Amigos na Mesma Rede (LAN)

### Opção 1: Mesma Rede Local (WiFi)

1. Inicie o servidor no seu computador
2. Descubra seu IP local:
   - **Windows**: Abra CMD e digite `ipconfig` (procure por "IPv4")
   - **Mac/Linux**: Abra Terminal e digite `ifconfig` ou `ip addr`
3. Seus amigos acessam: `http://SEU_IP:3000`
   - Exemplo: `http://192.168.1.100:3000`

### Opção 2: Jogar pela Internet

Para jogar com amigos fora da sua rede, você precisa de um dos seguintes:

#### A) Usando ngrok (Mais Fácil - Grátis)

1. Baixe o ngrok: https://ngrok.com/download
2. Descompacte e execute:
   ```bash
   ./ngrok http 3000
   ```
3. O ngrok vai gerar uma URL pública (ex: `https://abc123.ngrok.io`)
4. Compartilhe essa URL com seus amigos!

#### B) Hospedagem Online (Gratuitas)

**Render.com (Recomendado):**
1. Crie conta em: https://render.com
2. Clique em "New +" → "Web Service"
3. Conecte seu GitHub (faça upload do código lá)
4. Configure:
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Deploy! Vai gerar uma URL pública

**Heroku:**
1. Crie conta em: https://heroku.com
2. Instale Heroku CLI
3. Execute:
   ```bash
   heroku login
   heroku create nome-do-seu-jogo
   git push heroku main
   ```

**Railway.app:**
1. Acesse: https://railway.app
2. Faça login com GitHub
3. Clique em "New Project" → "Deploy from GitHub"
4. Selecione o repositório
5. Deploy automático!

**Glitch.com:**
1. Acesse: https://glitch.com
2. Importe o código
3. Edite no próprio navegador
4. URL pública gerada automaticamente

## 🎯 Como Jogar

### Layout da Mesa:
- **Mesa Hexagonal Verde** - 6 jogadores posicionados nos vértices
- **Centro da Mesa** - Cartas jogadas aparecem aqui com o nome do jogador embaixo
- **Canto Superior Direito** - Manilha da rodada sempre visível
- **Suas Cartas** - Aparecem embaixo da mesa, visíveis apenas para você
- **Cartas dos Outros** - Aparecem viradas (verso azul) exceto na primeira rodada

### Criar Jogo:
1. Digite seu nome
2. Clique em "Criar Novo Jogo"
3. Compartilhe o código com 5 amigos

### Entrar em Jogo:
1. Digite seu nome
2. Digite o código do jogo
3. Clique em "Entrar no Jogo"

### Durante o Jogo:
- **Clique na carta** para jogá-la virada para cima (todos veem)
- **Passe o mouse na carta** e clique em "Jogar Escondida" para jogar virada para baixo
- Use **"TRUCO!"** para aumentar a aposta
- **"Aceitar"** ou **"Correr"** quando adversário pede truco
- A **vez do jogador** é indicada por uma animação no nome dele
- Primeiro time a **12 pontos vence**!

## 📁 Estrutura do Projeto

```
truco-multiplayer/
├── server.js          # Servidor Node.js com Socket.IO
├── public/
│   └── index.html     # Interface do jogo (cliente)
├── package.json       # Dependências do projeto
└── README.md         # Este arquivo
```

## 🔧 Modificar a Porta

Para mudar a porta (padrão: 3000), edite `server.js`:

```javascript
const PORT = process.env.PORT || 3000; // Mude 3000 para a porta desejada
```

Ou use variável de ambiente:
```bash
PORT=8080 npm start
```

## 🐛 Problemas Comuns

### "Porta já em uso"
- Mude a porta ou feche o programa usando a porta 3000

### "npm não encontrado"
- Instale o Node.js primeiro

### "Conexão recusada"
- Verifique se o servidor está rodando
- Confirme o firewall não está bloqueando a porta

### Amigos não conseguem conectar (LAN)
- Desative temporariamente o firewall do Windows
- Verifique se todos estão na mesma rede WiFi

## 📝 Regras do Truco Paulista

- Jogo de 6 jogadores (3v3)
- Primeira rodada: cartas visíveis
- Valor inicial: 3 pontos
- Truco: 3 → 6 → 9 → 12
- Vence quem ganhar 2 de 3 rodadas
- Primeiro a 12 pontos vence o jogo

## 🤝 Contribuir

Sinta-se livre para modificar e melhorar o jogo!

## 📄 Licença

ISC - Livre para uso pessoal e comercial
