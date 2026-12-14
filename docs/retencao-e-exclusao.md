# TrackArc — retenção e exclusão

Vigência: 14/12/2026. Responsável: Maxwell Cortez.

Este procedimento acompanha as páginas públicas. Não implementa automação, não altera o Supabase e não autoriza exclusões nesta sessão. O responsável delegou a definição de uma regra compatível com o projeto.

| Item | Prazo | Execução |
|---|---|---|
| Pedido de exclusão por e-mail | Até 15 dias corridos após confirmação da titularidade | Manual, pelo responsável |
| Backup manual criptografado | Até 30 dias da criação | Descartar manualmente todas as cópias sob controle do responsável |
| E-mails de suporte | Até 90 dias do encerramento | Descarte manual, incluindo lixeira segundo as opções do provedor |
| Dados pessoais de convites | Até 30 dias após resgate, vencimento ou exclusão da conta, o primeiro evento | Remover/anonimizar e-mail e observações identificáveis; preservar integridade dos vínculos de cortesias existentes |
| Logs de API e banco | 1 dia no plano atual Free do Supabase | Retenção existente do provedor; não foi alterada |

Exceção: retenção estritamente necessária para obrigação legal, incidente ou exercício de direitos, com finalidade e prazo informados ao titular. Não usar essa exceção como prazo indeterminado padrão.

## Atendimento de exclusão

1. Receber o pedido em contato.seriesanime@gmail.com. Não pedir senha, códigos nem documentos na mensagem inicial.
2. Confirmar que o solicitante controla a conta. Pedidos enviados pelo endereço cadastrado podem ter a titularidade confirmada pelo próprio canal; em caso de dúvida, usar verificação proporcional. Se não houver acesso ao endereço, avaliar alternativa com o titular.
3. Informar como gerenciar a assinatura na Google Play. Não condicionar o recebimento do pedido a reinstalar o app ou efetuar pagamento. O cancelamento da renovação e a exclusão da conta são operações distintas.
4. Processar a exclusão pelo procedimento administrativo seguro já existente, conferindo a conta-alvo. A autorização para excluir uma conta deve vir do respectivo titular. Não apagar usuários de teste para validar esta publicação.
5. Conferir o resultado e enviar a confirmação ao titular. Se houver falha, não afirmar exclusão concluída.
6. Atender remoção/anonimização de registros pessoais de convite até o prazo. A FK de account_invites.redeemed_by usa SET NULL e o e-mail do convite não é apagado automaticamente pela cascata. Não apagar o convite inteiro sem verificar as FKs das cortesias: evitar remover benefícios de outras contas ou vínculos necessários.
7. Manter o registro do pedido concluído apenas durante o prazo de suporte, com acesso restrito.

## Backups e restauração

- Inventariar os backups manuais já criados, com data e local das cópias. O backup PROD documentado de 13/12/2026 está sujeito ao limite de 30 dias desde a criação.
- O prazo é máximo: um backup pode ser descartado antes. Não manter cópias antigas em downloads, sincronizadores ou outros dispositivos além desse prazo.
- O processo é manual. Esta publicação não cria agendamento nem confirma o descarte de cópias existentes.
- Backups ficam criptografados e restritos à recuperação de falhas. Manter a senha separada.
- Antes de recolocar um backup restaurado em uso, reaplicar as exclusões concluídas após o snapshot, usando o registro temporário dos pedidos, para não reativar contas excluídas.
- Nenhuma restauração ou descarte foi executado nesta rodada.

## Rotina manual

Verificar a caixa de suporte regularmente para cumprir o prazo de 15 dias. Revisar semanalmente backups, atendimentos encerrados e convites, removendo os que estejam próximos do limite. Publicar esta regra cria um compromisso operacional; não significa que a rotina está automatizada.

## Evidências e limites desta rodada

- PROD foi apenas consultado. Plano Free confirmado.
- FKs de conta, biblioteca, compras e cortesias usam cascata de exclusão. account_invites.redeemed_by usa SET NULL.
- auth.audit_log_entries estava vazia. Isso não prova configuração futura nem substitui uma política de auditoria.
- Nenhuma conta foi excluída; a caixa de suporte não foi acessada e nenhum e-mail foi enviado para teste.
- O site de exclusão é estático e usa mailto; não contém credenciais, token de sessão nem chave do Supabase.
- A prévia DEV e o PR #1 não foram mesclados nem modificados.

Referências:
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://supabase.com/docs/guides/observability/logs
- https://support.google.com/googleplay/answer/7018481
