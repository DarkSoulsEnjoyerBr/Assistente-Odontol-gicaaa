document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const conversationDisplay = document.getElementById('conversation-display');
    const choicesArea = document.getElementById('choices-area');
    const restartButton = document.getElementById('restart-button');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    // --- Conversation Flow Data ---
    const conversationNodes = {
        'start': {
            message: 'Olá! Sou seu assistente virtual para agendamentos. Como posso ajudar?',
            choices: [
                { text: 'Agendar uma consulta', nextNodeId: 'schedule_appointment' },
                { text: 'Ver especialidades', nextNodeId: 'specialties_info' },
                { text: 'Falar com a recepção', nextNodeId: 'reception' }
            ]
        },
        'schedule_appointment': {
            message: 'Para qual tipo de serviço você gostaria de agendar?',
            choices: [
                { text: 'Limpeza e profilaxia', nextNodeId: 'service_cleaning' },
                { text: 'Clareamento dental', nextNodeId: 'service_whitening' },
                { text: 'Restauração/cárie', nextNodeId: 'service_restoration' },
                { text: 'Voltar ao início', nextNodeId: 'start' }
            ]
        },
        'service_cleaning': {
            message: 'Ótimo! Temos horários disponíveis para limpeza e profilaxia. Qual período do dia seria melhor para você?',
            choices: [
                { text: 'Manhã (8h - 12h)', nextNodeId: 'confirm_time' },
                { text: 'Tarde (13h - 17h)', nextNodeId: 'confirm_time' },
                { text: 'Voltar aos serviços', nextNodeId: 'schedule_appointment' }
            ]
        },
        'service_whitening': {
            message: 'Clareamento dental, excelente escolha! Precisamos de um horário de 2 horas. Qual dia da semana prefere?',
            choices: [
                { text: 'Segunda ou terça', nextNodeId: 'confirm_appointment' },
                { text: 'Quarta ou quinta', nextNodeId: 'confirm_appointment' },
                { text: 'Sexta', nextNodeId: 'confirm_appointment' },
                { text: 'Voltar aos serviços', nextNodeId: 'schedule_appointment' }
            ]
        },
        'service_restoration': {
            message: 'Restauração. Dependendo do caso, pode levar de 30 a 60 minutos. Gostaria de agendar para essa semana?',
            choices: [
                { text: 'Sim, essa semana.', nextNodeId: 'confirm_availability' },
                { text: 'Não, prefiro a próxima semana.', nextNodeId: 'confirm_availability' },
                { text: 'Voltar aos serviços', nextNodeId: 'schedule_appointment' }
            ]
        },
        'confirm_time': {
            message: 'Perfeito! Sua consulta para limpeza foi agendada. Um e-mail de confirmação será enviado. Precisa de mais alguma coisa?',
            choices: [
                { text: 'Sim, voltar ao início.', nextNodeId: 'start' },
                { text: 'Não, obrigado(a).', nextNodeId: 'end_conversation' }
            ]
        },
        'confirm_appointment': {
            message: 'Agendamento confirmado para clareamento. Você receberá uma ligação da nossa equipe para acertar os detalhes. Precisa de mais alguma coisa?',
            choices: [
                { text: 'Sim, voltar ao início.', nextNodeId: 'start' },
                { text: 'Não, obrigado(a).', nextNodeId: 'end_conversation' }
            ]
        },
        'confirm_availability': {
            message: 'Entendido. Verificaremos a disponibilidade e entraremos em contato com você por telefone ou e-mail. Precisa de mais alguma coisa?',
            choices: [
                { text: 'Sim, voltar ao início.', nextNodeId: 'start' },
                { text: 'Não, obrigado(a).', nextNodeId: 'end_conversation' }
            ]
        },
        'specialties_info': {
            message: 'Nossa clínica oferece as seguintes especialidades: Ortodontia (aparelhos), Endodontia (canal), Implantodontia e Periodontia. Qual te interessa?',
            choices: [
                { text: 'Ortodontia', nextNodeId: 'specialty_orthodontics' },
                { text: 'Outra especialidade', nextNodeId: 'specialty_other' },
                { text: 'Voltar ao início', nextNodeId: 'start' }
            ]
        },
        'specialty_orthodontics': {
            message: 'Para ortodontia, o ideal é agendar uma avaliação inicial. Podemos verificar a disponibilidade de horários para você?',
            choices: [
                { text: 'Sim, por favor.', nextNodeId: 'confirm_availability' },
                { text: 'Não, obrigado(a).', nextNodeId: 'end_conversation' },
                { text: 'Voltar às especialidades', nextNodeId: 'specialties_info' }
            ]
        },
        'specialty_other': {
            message: 'Para outras especialidades, por favor, entre em contato diretamente com nossa recepção para agendar uma consulta com o especialista.',
            choices: [
                { text: 'Falar com a recepção', nextNodeId: 'reception' },
                { text: 'Voltar ao início', nextNodeId: 'start' }
            ]
        },
        'reception': {
            message: 'Certo. Estou transferindo você para a recepção agora. Por favor, aguarde na linha.',
            choices: [
                { text: 'Ok, aguardar.', nextNodeId: 'end_conversation' }
            ]
        },
        'end_conversation': {
            message: 'Foi um prazer ajudar! Tenha um ótimo dia. Se precisar de mais alguma coisa, sinta-se à vontade para iniciar uma nova conversa.',
            choices: [
                { text: 'Iniciar nova conversa', nextNodeId: 'start' }
            ]
        }
    };

    let currentNodeId = 'start'; // Start with the 'start' node

    // --- Helper Functions ---
    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    function hideMessage() {
        messageBox.style.display = 'none';
    }

    function addMessageToDisplay(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        messageDiv.textContent = text;
        conversationDisplay.appendChild(messageDiv);
        conversationDisplay.scrollTop = conversationDisplay.scrollHeight;
    }

    function displayNode(nodeId) {
        const node = conversationNodes[nodeId];
        if (!node) {
            addMessageToDisplay('Erro: Nó de conversa não encontrado.', 'bot');
            choicesArea.innerHTML = '';
            return;
        }

        addMessageToDisplay(node.message, 'bot');
        choicesArea.innerHTML = '';

        node.choices.forEach(choice => {
            const button = document.createElement('button');
            button.classList.add('choice-button');
            button.textContent = choice.text;
            button.addEventListener('click', () => handleChoice(choice.text, choice.nextNodeId));
            choicesArea.appendChild(button);
        });
    }

    function handleChoice(choiceText, nextNodeId) {
        addMessageToDisplay(choiceText, 'user');
        currentNodeId = nextNodeId;
        displayNode(currentNodeId);
    }

    function restartConversation() {
        if (confirm('Tem certeza que deseja reiniciar a conversa?')) {
            conversationDisplay.innerHTML = '';
            addMessageToDisplay('Bem-vindo(a) à nossa clínica!', 'bot');
            currentNodeId = 'start';
            displayNode(currentNodeId);
        }
    }

    // --- Event Listeners ---
    restartButton.addEventListener('click', restartConversation);
    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) {
            hideMessage();
        }
    });

    // --- Initialization ---
    displayNode(currentNodeId);
});