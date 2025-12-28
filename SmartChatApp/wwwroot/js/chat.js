// --- chat.js (Corrected Version) ---

document.addEventListener("DOMContentLoaded", function () {
    console.log("STEP 1: JavaScript File Loaded successfully.");

    // 1. Setup SignalR (Using Capital 'R')
    // The library is already loaded in HTML, so we just use 'signalR' directly.
    const connection = new signalR.HubConnectionBuilder()
        .withUrl("/chatHub")
        .build();

    // 2. Start Connection
    connection.start().then(function () {
        console.log("STEP 2: Connected to Server!");
        alert("STEP 2: Connected to Server!"); // Remove this alert later if it gets annoying
        var btn = document.getElementById("sendButton");
        if (btn) btn.disabled = false;
        var input = document.getElementById("messageInput");
        if (input) input.disabled = false;
    }).catch(function (err) {
        console.error("CRITICAL ERROR: Could not connect to server.", err);
        alert("CRITICAL ERROR: Could not connect to server.\n" + err.toString());
    });

    // 3. Button Click Logic
    var btn = document.getElementById("sendButton");

    if (btn) {
        btn.addEventListener("click", function (event) {
            event.preventDefault();
            sendMessage();
        });
    } else {
        console.error("ERROR: The Send Button was not found in HTML!");
    }

    function sendMessage() {
        var receiver = document.getElementById("currentReceiver").value;
        var message = document.getElementById("messageInput").value;

        if (receiver === "") {
            alert("STOP: No receiver selected! Click a user on the left first.");
            return;
        }
        if (message === "") {
            alert("Please type a message first.");
            return;
        }

        // Send to Server
        connection.invoke("SendPrivateMessage", receiver, message)
            .then(function () {
                // Clear input only after success
                document.getElementById("messageInput").value = "";
            })
            .catch(function (err) {
                alert("STEP 5 (ERROR): Server rejected the message.\n" + err.toString());
                console.error(err);
            });
    }

    // 4. Receive Message
    connection.on("ReceiveMessage", function (sender, message, time) {
        console.log("Message received from: " + sender);

        var currentReceiver = document.getElementById("currentReceiver").value;
        var currentUser = document.getElementById("currentUser").value;

        // Show message if it belongs to the active chat OR if I sent it
        if (sender === currentReceiver || sender === currentUser) {
            var chatBox = document.getElementById("messagesList");
            var isMe = (sender === currentUser);

            var div = document.createElement("div");
            div.className = isMe ? "msg msg-sent" : "msg msg-received";
            div.innerHTML = `${message} <span class="time-stamp">${time}</span>`;
            chatBox.appendChild(div);

            // Auto-scroll to bottom
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    });
});

// --- HELPER FUNCTIONS (Must be outside the main block to work with HTML onclick) ---

function selectUser(element, receiverName) {
    // 1. Highlight the selected user
    document.querySelectorAll('.user-item').forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    // 2. Set hidden values
    document.getElementById("currentReceiver").value = receiverName;
    document.getElementById("chatHeader").innerHTML = `<strong>${receiverName}</strong>`;

    // 3. Enable inputs
    document.getElementById("messageInput").disabled = false;
    document.getElementById("sendButton").disabled = false;

    // 4. Load History
    loadChatHistory(receiverName);
}

function loadChatHistory(receiver) {
    var chatBox = document.getElementById("messagesList");
    chatBox.innerHTML = '<div style="padding:20px; text-align:center; color:#888;">Loading history...</div>';

    fetch(`/Home/GetChatHistory?otherUser=${receiver}`)
        .then(res => res.json())
        .then(data => {
            chatBox.innerHTML = ""; // Clear "Loading..." text
            if (data.length === 0) {
                chatBox.innerHTML = '<div style="padding:20px; text-align:center; color:#ccc;">No messages yet. Say Hi!</div>';
                return;
            }

            data.forEach(msg => {
                var currentUser = document.getElementById("currentUser").value;
                var isMe = (msg.senderName === currentUser);

                var div = document.createElement("div");
                div.className = isMe ? "msg msg-sent" : "msg msg-received";

                // Handle different date formats safely
                var timeDisplay = msg.timestamp || "";

                div.innerHTML = `${msg.content} <span class="time-stamp">${timeDisplay}</span>`;
                chatBox.appendChild(div);
            });
            // Scroll to bottom after loading history
            chatBox.scrollTop = chatBox.scrollHeight;
        })
        .catch(err => {
            console.error("Failed to load history:", err);
            chatBox.innerHTML = '<div style="color:red; text-align:center;">Failed to load history.</div>';
        });
    function deleteConversation(otherUser) {
        if (!confirm("Are you sure you want to delete all messages with " + otherUser + "?")) {
            return; // Stop if user clicks Cancel
        }

        // Call the Server to delete data
        fetch(`/Home/DeleteConversation?otherUser=${otherUser}`, { method: 'POST' })
            .then(response => {
                if (response.ok) {
                    alert("Conversation deleted!");
                    // Optionally clear the chat box if that user was selected
                    var currentReceiver = document.getElementById("currentReceiver").value;
                    if (currentReceiver === otherUser) {
                        document.getElementById("messagesList").innerHTML = "";
                    }
                    // Reload page to refresh list (optional)
                    location.reload();
                } else {
                    alert("Error deleting conversation.");
                }
            })
            .catch(error => console.error('Error:', error));
    }
}