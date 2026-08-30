import { supabase } from './supabase.js';

const [{ data: memories }, { data: photos }, { data: spots }] = await Promise.all([
  supabase.from('memories').select('id'),
  supabase.from('photos').select('id'),
  supabase.from('spots').select('id'),
]);

document.getElementById('stats').innerHTML = `
<div class="hero-card">
  <h2>Our Memory</h2>
  <p>사진 ${photos?.length || 0}장</p>
  <p>장소 ${spots?.length || 0}곳</p>
  <p>기록 ${memories?.length || 0}개</p>
</div>`;
