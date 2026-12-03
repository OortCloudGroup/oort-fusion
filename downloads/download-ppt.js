const downloadLinks = document.querySelectorAll('[data-ppt-download]');
const totalBytes = 91007447;
const partCount = 29;
const downloadStatus = document.createElement('div');
downloadStatus.setAttribute('role', 'status');
downloadStatus.hidden = true;
document.querySelector('.closing-actions').after(downloadStatus);
let downloading = false;

async function downloadPresentation(event) {
  event.preventDefault();
  if (downloading) return;
  downloading = true;
  const originalLabels = Array.from(downloadLinks, link => {
    const label = link.querySelector('span');
    link.setAttribute('aria-disabled', 'true');
    return label.textContent;
  });

  try {
    const parts = [];
    let downloadedBytes = 0;
    for (let index = 0; index < partCount; index++) {
      downloadLinks.forEach(link => {
        link.querySelector('span').textContent =
          '下载中 ' + Math.floor(downloadedBytes / totalBytes * 100) + '%';
      });
      const part = String(index).padStart(2, '0');
      const response = await fetch('downloads/parts/part-' + part + '.bin');
      if (!response.ok) throw new Error('PPT 分段请求失败');
      const blob = await response.blob();
      parts.push(blob);
      downloadedBytes += blob.size;
    }
    if (downloadedBytes !== totalBytes) throw new Error('PPT 文件不完整');

    const file = new Blob(parts, {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = '【主打胶片】融合通信中台介绍.pptx';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    downloadStatus.textContent = 'PPT 下载中断，请点击「下载 PPT」重试。';
    downloadStatus.hidden = false;
    downloadStatus.scrollIntoView({ block: 'nearest' });
  } finally {
    downloadLinks.forEach((link, index) => {
      link.querySelector('span').textContent = originalLabels[index];
      link.removeAttribute('aria-disabled');
    });
    downloading = false;
  }
}

downloadLinks.forEach(link => link.addEventListener('click', event => {
  downloadStatus.hidden = true;
  downloadPresentation(event);
}));
