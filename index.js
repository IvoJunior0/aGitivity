import * as readline from "node:readline/promises";

async function fetchData(username) {
    try {
        const response = await fetch(
            `https://api.github.com/users/${username}/events`,
        );

        if (!response.ok) {
            throw new Error(response.status);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        const messages = {
            400: "Requisição inválida. Verifique o nome de usuário e tente novamente.",
            410: "O recurso solicitado não está mais disponível.",
            429: "Limite de requisições atingido. Tente novamente mais tarde.",
            404: "Nenhum perfil encontrado",
            429: "Limite de requisições atingido. Tente novamente mais tarde.",
            500: "Erro interno do GitHub. Tente novamente mais tarde.",
            502: "Erro no servidor do GitHub. Tente novamente mais tarde.",
            503: "Serviço do GitHub indisponível. Tente novamente mais tarde.",
            504: "Tempo de resposta do GitHub esgotado. Tente novamente mais tarde.",
        };

        console.error(`Erro: ${messages[error.message]}`);
    }
}

/**
 * Função para obter a mensagem formatada com base no evento e na contagem.
 * Mensagens são baseadas em type events da API do GitHub e organizadas por um objeto de mensagens.
 *
 * @param {*} event - Evento do Github.
 * @param {*} count - Quantidade de eventos iguais.
 * @returns Mensagem formatada com base no evento e contagem.
 */
function getEventMessage(event, count) {
    const repoName = event.repo.name;
    const eventType = event.type;

    const messages = {
        CommitCommentEvent: `Comentou ${count}x em commits no repositório ${repoName}`,
        CreateEvent:
            count > 1
                ? `Criou ${count} repositórios/branches/tags`
                : `Criou ${event.payload.ref_type} no repositório ${repoName}`,
        DeleteEvent:
            count > 1
                ? `Deletou ${count} branches/tags`
                : `Deletou ${event.payload.ref_type} do repositório ${repoName}`,
        DiscussionEvent: `Criou ${count}x discussões no repositório ${repoName}`,
        ForkEvent:
            count > 1
                ? `Fez ${count} forks do respositório ${repoName}`
                : `Fez fork do repositório ${repoName}`,
        GollumEvent: `Editou ${count}x páginas wiki no repositório ${repoName}`,
        IssueCommentEvent: `Comentou ${count}x em issues no repositório ${repoName}`,
        IssuesEvent: `${event.payload.action === "opened" ? "Abriu" : "Fechou"} ${count}x issues no repositório ${repoName}`,
        MemberEvent: `Adicionou ${count} colaboradores ao repositório ${repoName}`,
        PublicEvent: `Tornou o repositório ${repoName} público`,
        WatchEvent: `Deu estrela no repositório ${repoName}`,

        PushEvent: `Fez ${count} commits no repositório ${repoName}`,
        PullRequestEvent: `${event.payload.action === "opened" ? "Abriu" : event.payload.action === "closed" ? "Fechou" : "Mesclou"} pull request no repositório ${repoName}`,
        PullRequestReviewEvent: `Fez review de pull request no repositório ${repoName}`,
        PullRequestReviewCommentEvent: `Comentou em review no repositório ${repoName}`,
        ReleaseEvent: `Publicou release ${event.payload.release?.tag_name || ""} no repositório ${repoName}`,
    };

    return (
        messages[eventType] || `Evento ${eventType} no repositório ${repoName}`
    );
}

async function printData(user) {
    const json = await fetchData(user);

    if (json) {
        if (json.length === 0) {
            console.log(
                `\n-> Nenhuma atividade recente de ${user} encontrada.`,
            );
            return;
        }

        let pointer = 0;
        let eventCounter = 1;

        console.log(`\nAtividades recentes de ${user}:\n`);

        for (let i = 1; i < json.length; i++) {
            const currentElement = json[i];
            const previousElement = json[i - 1];

            if (
                previousElement["repo"]["name"] ===
                    currentElement["repo"]["name"] &&
                previousElement["type"] === currentElement["type"]
            ) {
                eventCounter++;
            } else {
                console.log(
                    "-> " + getEventMessage(json[pointer], eventCounter),
                );
                pointer = i;
                eventCounter = 1;
            }
        }

        console.log("-> " + getEventMessage(json[pointer], eventCounter));
    }
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

// INÍCIO DO PROGRAMA.

console.clear();
const asciiArt = `
  ____   ____  ____  ______  ____  __ __  ____  ______  __ __ 
 /    | /    ||    ||      ||    ||  |  ||    ||      ||  |  |
|  o  ||   __| |  | |      | |  | |  |  | |  | |      ||  |  |
|     ||  |  | |  | |_|  |_| |  | |  |  | |  | |_|  |_||  ~  |
|  _  ||  |_ | |  |   |  |   |  | |  :  | |  |   |  |  |___, |
|  |  ||     | |  |   |  |   |  |  \\\   /  |  |   |  |  |     |
|__|__||___,_||____|  |__|  |____|  \\\_/  |____|  |__|  |____/ 
`;
console.log(asciiArt);
console.log("Bem-vindo ao aGitivity! \nDescubra as atividades recentes de qualquer usuário do GitHub.");

async function main() {
    while (true) {
        try {
            const githubUsername = await rl.question(`\nUsername do Github: `);

            await printData(githubUsername);
        } catch (error) {
            if (error.name === "AbortError") {
                rl.close();
                console.log("\nObrigado por usar o aGitivity! Até mais! :D\n");
                return;
            }

            console.error('Erro inesperado:', error);
        }
    }
}

main();