document.getElementById('btnOn').onclick = function () {
    document.getElementById('status').innerText = 'LED ON';
};

document.getElementById('btnOff').onclick = function () {
    document.getElementById('status').innerText = 'LED OFF';
};

const chromeVersionButton = document.getElementById('btnChromeVersion');
const chromeVersionStatus = document.getElementById('chromeVersionStatus');

chromeVersionButton.addEventListener('click', async function () {
    chromeVersionStatus.textContent = 'Checking Chrome version...';

    try {
        let version = null;
        const userAgentData = navigator.userAgentData;

        if (userAgentData && typeof userAgentData.getHighEntropyValues === 'function') {
            const details = await userAgentData.getHighEntropyValues(['fullVersionList']);
            const chromeBrand = details.fullVersionList.find(function (brand) {
                return brand.brand === 'Google Chrome';
            });
            version = chromeBrand ? chromeBrand.version : null;
        }

        if (!version && !/\b(?:Edg|OPR)\//.test(navigator.userAgent)) {
            const match = navigator.userAgent.match(/\bChrome\/([\d.]+)/);
            version = match ? match[1] : null;
        }

        chromeVersionStatus.textContent = version
            ? `Chrome version: ${version}`
            : 'Chrome version is not available in this browser.';
    } catch (error) {
        chromeVersionStatus.textContent = `Could not read Chrome version (${error.message})`;
    }
});

const baudRateSelect = document.getElementById('baudRate');
const connectButton = document.getElementById('btnConnect');
const disconnectButton = document.getElementById('btnDisconnect');
const serialStatus = document.getElementById('serialStatus');
const protocolStatus = document.getElementById('protocolStatus');
const secureContextStatus = document.getElementById('secureContextStatus');
const serialApiStatus = document.getElementById('serialApiStatus');
const usbApiStatus = document.getElementById('usbApiStatus');
const userAgentStatus = document.getElementById('userAgentStatus');
const usbCheckButton = document.getElementById('btnCheckUsb');
const usbRequestButton = document.getElementById('btnRequestUsb');
const usbDeviceStatus = document.getElementById('usbDeviceStatus');
let serialPort = null;

const serialSupported = 'serial' in navigator;
const usbSupported = 'usb' in navigator;
protocolStatus.textContent = location.protocol;
secureContextStatus.textContent = window.isSecureContext ? 'Yes' : 'No';
serialApiStatus.textContent = serialSupported ? 'Available' : 'Not supported';
usbApiStatus.textContent = usbSupported ? 'Available' : 'Not supported';
userAgentStatus.textContent = navigator.userAgent;
usbCheckButton.disabled = !usbSupported;
usbRequestButton.disabled = !usbSupported;
usbDeviceStatus.textContent = usbSupported
    ? 'Click "Check USB devices" to list previously authorized devices.'
    : 'WebUSB is not supported in this browser.';

async function checkUSB() {
    usbDeviceStatus.textContent = 'Checking USB devices...';

    try {
        const devices = await navigator.usb.getDevices();
        const deviceDetails = devices.map(function (device) {
            return {
                vendorId: device.vendorId,
                productId: device.productId
            };
        });

        usbDeviceStatus.textContent = `USB devices: ${devices.length}\n${
            JSON.stringify(deviceDetails, null, 2)
        }`;
    } catch (error) {
        usbDeviceStatus.textContent = `Could not check USB devices (${error.message})`;
    }
}

usbCheckButton.addEventListener('click', checkUSB);

async function requestUSB() {
    usbDeviceStatus.textContent = 'Waiting for USB device selection...';

    try {
        const device = await navigator.usb.requestDevice({
            filters: [{}]
        });

        usbDeviceStatus.textContent =
            `Selected USB device: VID=${device.vendorId} PID=${device.productId}`;
    } catch (error) {
        usbDeviceStatus.textContent = error.name === 'NotFoundError'
            ? 'USB device selection canceled.'
            : `Could not select USB device (${error.message})`;
    }
}

usbRequestButton.addEventListener('click', requestUSB);

function setSerialConnected(connected) {
    connectButton.disabled = connected;
    disconnectButton.disabled = !connected;
    baudRateSelect.disabled = connected;
}

if (!serialSupported) {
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