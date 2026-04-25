const chatBody = document.getElementById('chatBody');
const userInput = document.getElementById('userInput');

// Simpan riwayat percakapan agar AI memiliki konteks
let conversationHistory = [];

function handleEnter(e) {
    if (e.key === 'Enter') processInput();
}

function processInput() {
    const text = userInput.value.trim();
    if (text === "") return;
    userInput.value = "";
    sendMsg(text);
}

async function sendMsg(text) {
    // 1. Tampilkan pesan user dan simpan ke riwayat
    appendMessage(text, 'user');
    conversationHistory.push({ role: 'user', text });

    // Matikan input sementara menunggu balasan
    userInput.disabled = true;

    // 2. Tambahkan placeholder pesan bot
    const botMsgDiv = appendMessage('', 'bot');
    botMsgDiv.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';

    try {
        // 3. Panggil API backend yang sudah dibuat
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation: conversationHistory })
        });

        if (!response.ok) throw new Error('Gagal mengambil respon dari server');

        const data = await response.json();
        const botReply = data.result;

        // 4. Update UI dengan jawaban dari AI dan simpan ke riwayat
        botMsgDiv.innerText = botReply;
        conversationHistory.push({ role: 'model', text: botReply });

    } catch (error) {
        console.error('Error:', error);
        botMsgDiv.innerText = 'Maaf Sobat Pendaki, ada kendala koneksi. Coba lagi nanti ya! 🏔️';
    } finally {
        // Aktifkan kembali input
        userInput.disabled = false;
        userInput.focus();
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `msg msg-${sender}`;
    msgDiv.innerText = text;
    chatBody.appendChild(msgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
    return msgDiv; // Kembalikan elemen agar bisa di-update teksnya nanti
}