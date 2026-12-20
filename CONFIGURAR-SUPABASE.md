# Nova Fase v1.57 (1.57.1) — sincronização privada

## Antes de começar
- Faça um backup local em Sistema → Configurações → Dados.
- O aplicativo funciona sem Supabase. Só o backup remoto precisa de internet.
- O ZIP inclui index.html, sw.js, manifest.json, icon-192.webp e version.json para publicação.
- Não envie arquivos pessoais de backup, senhas ou chaves secretas ao GitHub.
- A página é pública no GitHub Pages, porém a linha do banco é protegida por autenticação e RLS. O app instalado NÃO é uma tela de bloqueio: pessoas com acesso ao mesmo navegador podem ver os dados locais.
- Dados enviados: estado completo do app, diário, registros, configurações, avatar e fotos de registros. Não envie dados que não queira guardar no serviço. Não há criptografia ponta a ponta; o serviço opera o banco.
- Use apenas um projeto sob seu controle, respeitando os termos do serviço; caso necessário peça ajuda a um responsável.

## Configuração (uma vez)
1. Abra https://supabase.com/dashboard e crie um projeto próprio. Confira as condições do plano escolhido antes de confirmar.
2. Abra SQL Editor, crie uma consulta, cole todo o conteúdo de supabase.sql e execute.
3. Em Authentication → Users, crie seu usuário com e-mail e senha forte. Confirme/ative o usuário no painel conforme necessário. Se for um app só seu, mantenha cadastro público desativado nas configurações de Auth. Não envie a senha ao chat.
4. Nas configurações ou no diálogo Connect do projeto, copie a Project URL (https://SEU-PROJETO.supabase.co) e a chave publishable (sb_publishable_...) ou anon legada. **Nunca** copie service_role ou sb_secret_...
5. Publique os cinco arquivos web na raiz do repositório existente e abra o endereço habitual do GitHub Pages (mesma origem e caminho). Se estiver usando v1.56.1, use Configurações → Atualizações.
6. No PC: Sistema → Configurações → Sincronização. Cole URL e chave, salve e entre com o usuário. Clique Consultar. Se não existir backup, clique Enviar progresso e confirme.
7. No celular: abra o mesmo app, configure o mesmo projeto e entre com o mesmo usuário. Clique Consultar → Restaurar da nuvem. O progresso local anterior será guardado como cópia de recuperação no navegador e oferecido para download antes da substituição. A última cópia pode ser baixada pela aba Sincronização. Confira o arquivo baixado.
8. Depois da primeira sincronização em cada aparelho, a opção “Envio automático enquanto aberto” consulta o estado remoto a cada 30 segundos e ao voltar à internet. Se o servidor estiver na revisão conhecida, envia mudanças locais. Se houver outra revisão, avisa e você escolhe o que fazer.

## Conflitos e offline
- A sincronização é um backup integral com revisões, não uma fusão automática. Quando outro aparelho mudou a nuvem, restaure a versão remota ou envie a local conscientemente. Antes de substituir, o app oferece um arquivo JSON da versão que seria perdida. Guarde o arquivo e confirme que o download ocorreu.
- O UPDATE usa a revisão lida como filtro. Se outra sessão gravar entre leitura e envio, a operação não altera a linha.
- O limite implementado é 8 MiB por snapshot, incluindo fotos. Se exceder, exporte um backup local. Nada é apagado automaticamente.
- A senha nunca é armazenada pelo app. Tokens de sessão ficam no sessionStorage; ao fechar a sessão/navegador pode ser necessário entrar novamente. Sair desativa o envio automático e remove a sessão local, mas não apaga o backup remoto.
- Sem internet, o navegador mantém os dados locais. Um app já instalado pode abrir offline. Quando voltar a ficar online, o envio automático volta a consultar a nuvem caso esteja conectado.
- Se houver dados diferentes nos dois aparelhos antes do primeiro envio, exporte ambos. Não há fusão automática.
- O botão de reset local desativa o envio automático. Não apaga a nuvem.
- Para excluir permanentemente uma cópia na nuvem, use o painel do projeto sob sua conta de administração. Não exponha chaves administrativas.

## Verificação prática
1. PC: faça uma missão de campanha e envie. Confira a revisão.
2. Celular: consulte e restaure. Confirme XP, moedas, campanha, foto, diário.
3. Sem internet: realize outra atividade no celular; volte online e envie.
4. Faça mudanças offline em ambos: envie um e consulte no outro. Deve aparecer conflito.
5. Em outro usuário de teste (criado por você no painel), verifique que a consulta retorna nenhuma linha do primeiro usuário. Saia do usuário de teste e não envie o progresso real a ele.
6. Atualize o app pelo botão e verifique se os dados permanecem.

Referências oficiais: https://supabase.com/docs/guides/getting-started/api-keys ; https://supabase.com/docs/guides/database/secure-data ; https://supabase.com/docs/guides/auth/sessions .
