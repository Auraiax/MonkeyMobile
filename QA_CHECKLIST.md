# MonkeyApp Mobile - QA Checklist

## 🔐 Auth/Onboarding
- [ ] Login com email/senha funciona
- [ ] Registro cria conta e perfil corretamente
- [ ] Mensagem de confirmação de email exibida
- [ ] Onboarding cria tribo corretamente
- [ ] Sessão persiste após fechar o app
- [ ] Logout funciona corretamente

## 🏠 Dashboard
- [ ] Saudação exibe nome do usuário
- [ ] Data atual formatada corretamente
- [ ] Contador de hábitos de hoje funciona
- [ ] Contador de metas funciona
- [ ] Barra de progresso de hábitos atualiza
- [ ] Lista de metas ativas exibe corretamente
- [ ] Estatísticas (maior streak, metas concluídas, hábitos ativos)

## 🎯 Metas
- [ ] Lista de metas carrega corretamente
- [ ] Filtro por categoria funciona
- [ ] Criar nova meta funciona
- [ ] Editar meta existente funciona
- [ ] Atualizar progresso (0%, 25%, 50%, 75%, 100%) funciona
- [ ] Excluir meta funciona
- [ ] Milestones são salvos corretamente
- [ ] Dificuldade é exibida corretamente
- [ ] Celebração ao completar meta (100%)

## 📅 Hábitos
- [ ] Lista de hábitos carrega corretamente
- [ ] Toggle de hábito funciona (marcar/desmarcar)
- [ ] Streak é calculado corretamente
- [ ] Mini-calendário semanal funciona
- [ ] Criar novo hábito funciona
- [ ] Hábito diário vs dias específicos
- [ ] Editar hábito existente funciona
- [ ] Celebração quando todos os hábitos do dia são completados

## 💰 Finanças
- [ ] Saldo total exibido corretamente
- [ ] Navegação de mês funciona
- [ ] Receitas/Despesas do mês calculadas
- [ ] Lista de contas funciona
- [ ] Adicionar conta funciona
- [ ] Lista de cartões funciona
- [ ] Adicionar cartão funciona
- [ ] Adicionar transação (receita) funciona
- [ ] Adicionar transação (despesa conta) funciona
- [ ] Adicionar transação (despesa cartão) funciona
- [ ] Parcelamento de cartão funciona
- [ ] Lista de transações recentes funciona
- [ ] Custos fixos - listar funciona
- [ ] Custos fixos - adicionar funciona
- [ ] Custos fixos - excluir funciona
- [ ] Sync automático de recorrentes funciona

## 📚 Biblioteca
- [ ] Lista de livros carrega
- [ ] Filtros (todos, lendo, lidos, quero ler) funcionam
- [ ] Busca por título/autor funciona
- [ ] Adicionar livro funciona
- [ ] Upload de capa funciona
- [ ] Ver detalhes do livro funciona
- [ ] Registrar leitura (páginas + notas) funciona
- [ ] Marcar como concluído funciona
- [ ] Rating de livro funciona
- [ ] Excluir livro funciona
- [ ] Seção "Lendo Agora" exibe livros em leitura

## 👤 Perfil
- [ ] Avatar carrega corretamente
- [ ] Trocar avatar funciona
- [ ] Editar nome funciona
- [ ] Rank/Bananas calculado corretamente
- [ ] Metas concluídas exibidas
- [ ] Troca de tribo funciona (se múltiplas)
- [ ] Seleção de tema funciona
- [ ] Tema persiste após fechar app
- [ ] Convidar parceiro funciona
- [ ] Excluir tribo funciona
- [ ] Logout funciona

## 🎨 Temas
- [ ] Tema Banana (light) funciona
- [ ] Tema Noturno (dark) funciona
- [ ] Tema Floresta (green) funciona
- [ ] Tema Oceano (blue) funciona
- [ ] Tema Rosa (pink) funciona
- [ ] Tema Clássico (classic) funciona
- [ ] Tema Lavanda (lavender) funciona

## 🎉 Celebrações
- [ ] Confetti ao completar meta 100%
- [ ] Confetti ao completar todos os hábitos do dia
- [ ] Confetti ao concluir livro

## 📱 Performance & UX
- [ ] Scroll suave em listas longas
- [ ] Pull-to-refresh funciona (dashboard)
- [ ] Loading states exibidos corretamente
- [ ] Modais abrem/fecham corretamente
- [ ] Teclado não cobre inputs
- [ ] FAB posicionado corretamente
- [ ] Safe area respeitada em notch/home indicator

## 🔄 Sincronização
- [ ] Dados persistem entre sessões
- [ ] Mudanças refletem no Supabase
- [ ] Offline handling básico (mensagens de erro)

## 📲 Plataformas
### iOS (Simulador)
- [ ] App inicia sem crash
- [ ] Navegação funciona
- [ ] Inputs respondem corretamente
- [ ] Imagens carregam

### Android (Emulador)
- [ ] App inicia sem crash
- [ ] Navegação funciona
- [ ] Inputs respondem corretamente
- [ ] Imagens carregam

---

## Como Executar

```bash
cd MonkeyMobile
npm install
npm start
# Pressione 'i' para iOS ou 'a' para Android
```

## Notas de Paridade com Web

| Feature | Web | Mobile |
|---------|-----|--------|
| Auth | ✅ | ✅ |
| Dashboard | ✅ | ✅ |
| Metas | ✅ | ✅ |
| Hábitos | ✅ | ✅ |
| Finanças | ✅ | ✅ |
| Biblioteca | ✅ | ✅ |
| Perfil | ✅ | ✅ |
| Temas | ✅ | ✅ |
| Sons | ✅ | ⚠️ (pendente) |
| Celebrações | ✅ | ✅ |
