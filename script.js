document.getElementById('btnOn').onclick = function () {
    document.getElementById('status').innerText = 'LED ON';
};

document.getElementById('btnOff').onclick = function () {
    document.getElementById('status').innerText = 'LED OFF';
};

const baudRateSelect = document.getElementById('baudRate');
const connectButton = document.getElementById('btnConnect');
const disconnectButton = document.getElementById('btnDisconnect');
const serialStatus = document.getElementById('serialStatus');
let serialPort = null;

function setSerialConnected(connected) {
    connectButton.disabled = connected;
    disconnectButton.disabled = !connected;
    baudRateSelect.disabled = connected;
}

if (!('serial' in navigator)) {
    connectButton.disabled = true;
    serialStatus.textContent = 'Serial: Web Serial is not supported in this browser.';
} else {
    connectButton.addEventListener('click', async function () {
        try {
            serialPort = await navigator.serial.requestPort();
            await serialPort.open({ baudRate: Number(baudRateSelect.value) });
            setSerialConnected(true);
            serialStatus.textContent = `Serial: Connected at ${baudRateSelect.value} baud`;
        } catch (error) {
            serialPort = null;
            serialStatus.textContent = error.name === 'AbortError'
                ? 'Serial: Connection canceled'
                : `Serial: Could not connect (${error.message})`;
        }
    });

    disconnectButton.addEventListener('click', async function () {
        try {
            await serialPort.close();
            serialPort = null;
            setSerialConnected(false);
            serialStatus.textContent = 'Serial: Disconnected';
        } catch (error) {
            serialStatus.textContent = `Serial: Could not disconnect (${error.message})`;
        }
    });

    navigator.serial.addEventListener('disconnect', function (event) {
        if (event.target === serialPort) {
            serialPort = null;
            setSerialConnected(false);
            serialStatus.textContent = 'Serial: Device disconnected';
        }
    });
}