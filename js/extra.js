const menu = document.getElementById('menu'), links = document.getElementById('links');
const setMenu = (open) => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

document.getElementById('joinf').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `نام: ${f.get('n')}\nرشته و ورودی: ${f.get('m')}\nانگیزه: ${f.get('w')}`;
  location.href = `mailto:uiaicommunity1400@gmail.com?subject=${encodeURIComponent('درخواست عضویت')}&body=${encodeURIComponent(body)}`;
  document.getElementById('joinmsg').textContent = 'اگر برنامه ایمیل باز نشد، همین اطلاعات را به uiaicommunity1400@gmail.com بفرست.';
});
