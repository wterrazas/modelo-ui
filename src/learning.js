function banparaLearning(view, page, {card, escape, read, save, normalize}) {
  const instructors=[
    {id:1,name:'Equipe de Interfaces',bio:'Reúne especialistas em interfaces, acessibilidade e documentação.'},
    {id:2,name:'Equipe de Processos',bio:'Mantém práticas e guias para organizar o atendimento.'}
  ];
  const seed=[
    {id:1,title:'Acessibilidade digital',category:'Interfaces',level:'Introdução',instructor:1,summary:'Use rótulos, contraste e navegação por teclado para tornar interfaces utilizáveis.',
      lessons:['Navegação por teclado','Rótulos e leitores de tela','Contraste e estados de foco']},
    {id:2,title:'Introdução a processos',category:'Operações',level:'Introdução',instructor:2,summary:'Organize uma fila de trabalho, defina responsáveis e acompanhe o atendimento.',
      lessons:['Identificação de etapas','Definição de responsáveis','Acompanhamento de indicadores']},
    {id:3,title:'Design de interfaces',category:'Interfaces',level:'Intermediário',instructor:1,summary:'Estruture telas e reutilize os elementos da biblioteca.',
      lessons:['Hierarquia de informação','Tokens visuais','Componentes reutilizáveis']}
  ];
  const storage='learning-demo';
  const legacy=read('selection-cursos',[]);
  const enrollments=Object.fromEntries(seed.filter((_,index)=>Array.isArray(legacy) && legacy.includes(index)).map(course=>[course.id,[]]));
  const data=read(storage,{courses:seed,enrollments});
  const focus=read('learning-focus',{});
  const link=(title,target)=>`<a href="#/${target}">${title}</a>`;
  const pick=(title,kind,id,target)=>`<a href="#/${target}" data-learning-pick="${kind}" data-id="${id}">${title}</a>`;
  const field=(label,control)=>`<label class="lab-field"><span>${label}</span>${control}</label>`;
  const teacher=id=>instructors.find(person=>person.id===id) || instructors[0];
  const item=()=>data.courses.find(course=>course.id===focus.course) || data.courses[0];
  const price=course=>course.price ?? (course.id===3?49:0);
  const priceLabel=course=>price(course)?new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(price(course)):'Gratuito';
  const progress=course=>data.enrollments[course.id]?.length || 0;
  const announce=text=>{$('#learning-status').textContent=text;};
  view.insertAdjacentHTML('beforeend',`<div class="learning-app">
    <nav class="library-row commerce-nav" aria-label="Aprendizagem">${link('Cursos','cursos')} ${link('Lista de cursos','lista-cursos')}
    ${link('Painel do aluno','aluno')} ${link('Criar curso','curso-novo')}</nav>
    <p id="learning-status" role="status"></p><div class="learning-body"></div></div>`);
  const root=view.querySelector('.learning-app');
  const $=selector=>root.querySelector(selector);
  const body=$('.learning-body');
  body.addEventListener('click',event=>{
    const control=event.target.closest('[data-learning-pick]');
    if (!control) return;
    focus[control.dataset.learningPick]=Number(control.dataset.id);
    if (!save('learning-focus',focus)) {event.preventDefault();announce('Não foi possível abrir este registro.');}
  });
  const courseLink=course=>pick(escape(course.title),'course',course.id,'curso');
  const teacherLink=course=>pick(teacher(course.instructor).name,'instructor',course.instructor,'instrutor');
  function catalog() {
    const grid=page.id==='cursos';
    body.innerHTML=card('Encontrar cursos',`<div class="library-row">
      ${field('Buscar curso','<input type="search" id="learning-search">')}
      ${field('Categoria','<select id="learning-category"><option value="">Todas</option><option>Interfaces</option><option>Operações</option></select>')}
      ${field('Preço','<select id="learning-price"><option value="">Todos</option><option value="free">Gratuitos</option><option value="paid">Pagos</option></select>')}
      ${link(grid?'Exibir lista':'Exibir cards',grid?'lista-cursos':'cursos')}</div>`)+ '<div id="learning-results" class="commerce-segment"></div>';
    function draw() {
      const query=normalize($('#learning-search').value);
      const category=$('#learning-category').value;
      const tier=$('#learning-price').value;
      const courses=data.courses.filter(course=>normalize(course.title).includes(query) && (!category || course.category===category)
        && (!tier || (tier==='paid')===Boolean(price(course))));
      $('#learning-results').innerHTML=courses.length?(grid?`<div class="library-grid">
        ${courses.map(course=>card(course.category,`<h3>${courseLink(course)}</h3><p>${escape(course.summary)}</p><p>${course.lessons.length} aulas · ${priceLabel(course)}</p>`)).join('')}</div>`:
        card('Cursos disponíveis',`<div class="library-table"><table><thead><tr><th scope="col">Título</th><th scope="col">Categoria</th><th scope="col">Instrutor</th>
        <th scope="col">Preço</th><th scope="col">Aulas</th></tr></thead><tbody>${courses.map(course=>`<tr><td>${courseLink(course)}</td><td>${course.category}</td>
        <td>${teacherLink(course)}</td><td>${priceLabel(course)}</td><td>${course.lessons.length}</td></tr>`).join('')}</tbody></table></div>`)):'<p role="status">Nenhum curso encontrado.</p>';
    }
    $('#learning-search').oninput=draw;
    $('#learning-category').onchange=draw;
    $('#learning-price').onchange=draw;
    draw();
  }
  function details() {
    const course=item();
    const completed=data.enrollments[course.id];
    body.innerHTML=card(course.title,`<p>${escape(course.summary)}</p><p>Categoria: ${escape(course.category)} · Nível: ${escape(course.level || seed.find(entry=>entry.id===course.id)?.level || 'Não informado')} · Instrutor: ${teacherLink(course)}</p>
      <p>${priceLabel(course)}</p>${course.requirements?`<p>Requisitos: ${escape(course.requirements)}</p>`:''}
      <details><summary>Prévia do curso</summary><p>Primeira aula: ${escape(course.lessons[0])}</p></details>
      ${completed?'<p>Inscrição confirmada nesta demonstração.</p>':'<button type="button" class="btn" id="learning-enroll">Inscrever-me</button>'}
      <fieldset class="learning-lessons"><legend>Aulas</legend>${course.lessons.map((lesson,index)=>`<label>
      <input type="checkbox" data-lesson="${index}" ${completed?.includes(index)?'checked':''} ${completed?'':'disabled'}>
      ${escape(lesson)}</label>`).join('')}</fieldset>
      <label for="learning-progress">Progresso do curso</label> <progress id="learning-progress" max="${course.lessons.length}" value="${progress(course)}"></progress>
      <p id="learning-progress-text">${progress(course)} de ${course.lessons.length} aulas concluídas.</p>`);
    const enroll=$('#learning-enroll');
    if (enroll) enroll.onclick=()=>{
      data.enrollments[course.id]=[];
      if (!save(storage,data)) {delete data.enrollments[course.id];return;}
      details();
      announce('Inscrição confirmada nesta demonstração.');
      body.querySelector('[data-lesson]').focus();
    };
    body.querySelectorAll('[data-lesson]').forEach(check=>{
      check.onchange=()=>{
        const index=Number(check.dataset.lesson);
        const previous=data.enrollments[course.id];
        data.enrollments[course.id]=check.checked?[...previous,index]:previous.filter(value=>value!==index);
        if (!save(storage,data)) {data.enrollments[course.id]=previous;check.checked=!check.checked;return;}
        $('#learning-progress').value=progress(course);
        const status=progress(course)+' de '+course.lessons.length+' aulas concluídas.';
        $('#learning-progress-text').textContent=status;
        announce(status);
      };
    });
  }
  function create() {
    body.innerHTML=card('Dados do curso fictício',`<form class="lab-form" id="learning-create">
      ${field('Título do curso','<input name="title" required maxlength="75">')}
      ${field('Categoria','<select name="category"><option>Interfaces</option><option>Operações</option></select>')}
      ${field('Instrutor',`<select name="instructor">${instructors.map(person=>`<option value="${person.id}">${person.name}</option>`).join('')}</select>`)}
      ${field('Nível','<select name="level"><option>Introdução</option><option>Intermediário</option><option>Avançado</option></select>')}
      ${field('Resumo','<textarea name="summary" required maxlength="240"></textarea>')}
      ${field('Preço fictício em reais','<input name="price" type="number" min="0" max="99999" step="0.01" value="0">')}
      ${field('Requisitos','<textarea name="requirements" maxlength="240"></textarea>')}
      ${field('Aulas, uma por linha','<textarea name="lessons" required maxlength="600"></textarea>')}
      <div><button class="btn">Salvar curso</button></div></form>`);
    const form=$('#learning-create');
    form.onsubmit=event=>{
      event.preventDefault();
      const values=new FormData(form);
      const title=values.get('title').trim(), summary=values.get('summary').trim();
      const lessons=values.get('lessons').split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
      if (!title || !summary || lessons.length<1 || lessons.length>10 || lessons.some(lesson=>lesson.length>100)) {
        announce('Informe título, resumo e uma a dez aulas de até cem caracteres.');
        return;
      }
      if (data.courses.some(course=>normalize(course.title)===normalize(title))) {announce('Já existe um curso com esse título.');return;}
      data.courses.push({id:Math.max(...data.courses.map(course=>course.id))+1,title,summary,lessons,price:Number(values.get('price')),requirements:values.get('requirements').trim(),
        category:values.get('category'),level:values.get('level'),instructor:Number(values.get('instructor'))});
      if (!save(storage,data)) {data.courses.pop();return;}
      form.reset();
      announce('Curso criado. Ele já aparece no catálogo.');
    };
  }
  const screens={
    cursos:catalog,'lista-cursos':catalog,curso:details,'curso-novo':create,
    aluno() {
      const enrolled=data.courses.filter(course=>Object.hasOwn(data.enrollments,course.id));
      body.innerHTML=card('Minha aprendizagem',enrolled.length?`<p>${enrolled.length} curso(s) inscrito(s).</p><ul>
        ${enrolled.map(course=>`<li>${courseLink(course)} · ${progress(course)}/${course.lessons.length} aulas concluídas</li>`).join('')}</ul>`:
        '<p>Você ainda não tem inscrições.</p>'+link('Explorar cursos','cursos'));
    },
    instrutor() {
      const person=teacher(focus.instructor);
      body.innerHTML=card(person.name,`<p>${person.bio}</p><h3>Cursos</h3><ul>${data.courses.filter(course=>course.instructor===person.id)
        .map(course=>`<li>${courseLink(course)}</li>`).join('')}</ul>`);
    }
  };
  screens[page.id]();
}
