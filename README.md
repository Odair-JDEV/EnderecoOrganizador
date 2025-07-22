# Organizador Endereço

Este é um aplicativo web para auxiliar na organização de dados de endereço a partir de arquivos TXT brutos, com foco especial na padronização de campos como PPOE e na ordenação de clientes com base em seus valores de sinal HST.

## Como Funciona

O "Organizador Endereço" permite que você carregue um arquivo TXT contendo dados de clientes e, em seguida, processa e organiza esses dados em um formato padronizado.

### Principais Funcionalidades

*   **Upload de Arquivo TXT:** Carregue facilmente seus arquivos de texto com a interface intuitiva.
*   **Processamento de Dados:** Analisa as linhas do arquivo TXT para extrair informações relevantes como Cliente, Rua, Número, Bairro, Referência, PPOE, Código de Serviço e SINAL HST.
*   **Padronização de PPOE:** Completa automaticamente endereços de e-mail incompletos no campo PPOE, especificamente substituindo variações de `@i` (e.g., `@i`, `@imicr`, etc.) por `@imicro.com.br`.
*   **Ordenação Inteligente:** Organiza os dados dos clientes com base nos valores de SINAL HST, priorizando:
    1.  Valores de `0,00|0,00|0,00|0,00` (todos zero) no topo.
    2.  Valores com os dois últimos campos zerados (`X|Y|0,00|0,00`).
    3.  Outros valores ordenados por RX MEDIA em ordem crescente (mais negativo primeiro).
*   **Visualização de Saída:** Exibe os dados processados e organizados em uma caixa de texto clara.
*   **Download de Saída:** Baixe os dados organizados em um novo arquivo TXT.
*   **Cópia Rápida:** Copie o conteúdo da saída organizada para a área de transferência com um clique.
*   **Design Moderno:** Interface de usuário com efeito glassmorphism e um gradiente de fundo vibrante para uma experiência visual agradável.

### Passo a Passo para Uso

1.  **Carregar o Arquivo:** Clique no botão "Escolher arquivo" (ou arraste e solte seu arquivo TXT) e selecione o arquivo que contém os dados a serem processados.
2.  **Visualizar Conteúdo Original:** O conteúdo do seu arquivo será exibido na área "Conteúdo do Arquivo Original".
3.  **Processar Dados:** Clique no botão "Processar e Organizar Dados". O aplicativo irá analisar o texto, padronizar os e-mails PPOE e organizar os clientes.
4.  **Ver Saída Organizada:** O resultado do processamento será exibido na área "Saída Organizada".
5.  **Baixar ou Copiar:** Você pode clicar em "Baixar Saída TXT" para salvar o resultado em seu computador ou "Copiar Saída" para copiar o texto para a área de transferência.

## Tecnologias Utilizadas

*   **Next.js:** Framework React para desenvolvimento de aplicações web.
*   **React:** Biblioteca JavaScript para construção de interfaces de usuário.
*   **Tailwind CSS:** Framework CSS para estilização rápida e responsiva.
*   **Lucide React:** Biblioteca de ícones moderna e personalizável.
*   **Shadcn/ui:** Componentes de interface de usuário construídos com Tailwind CSS e Radix UI.

## Desenvolvido por

Desenvolvido por Odair.dev
