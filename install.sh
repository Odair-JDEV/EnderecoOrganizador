#!/bin/bash

echo "Iniciando a instalação do projeto..."

# Verifica se o pnpm está instalado
if ! command -v pnpm &> /dev/null
then
    echo "pnpm não encontrado. Instalando pnpm..."
    npm install -g pnpm
    if [ $? -ne 0 ]; then
        echo "Erro ao instalar pnpm. Por favor, instale-o manualmente."
        exit 1
    fi
fi

echo "Instalando dependências com pnpm..."
pnpm install

if [ $? -ne 0 ]; then
    echo "Erro ao instalar dependências com pnpm."
    exit 1
fi

echo "Construindo o projeto Next.js..."
pnpm run build

if [ $? -ne 0 ]; then
    echo "Erro ao construir o projeto."
    exit 1
fi

echo "Instalação e build concluídos com sucesso!"
echo "Para iniciar o servidor de desenvolvimento, execute: pnpm run dev"
