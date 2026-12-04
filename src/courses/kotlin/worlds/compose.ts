import type { World } from '../../../types';
import { A, BUG, C, CMP, F, L, M, O, Q, S, T, TIP, W } from '../../helpers';

const world: World = {
  id: 'kt-compose',
  emoji: '🎨',
  color: '#ff7ab2',
  level: 'Intermedio-Avanzado',
  title: 'Estudio Jetpack Compose',
  desc: 'Composables, recomposición, state hoisting, ViewModel con StateFlow, Navigation, side effects y animaciones.',
  lessons: [
    L('composables', 'Composables, Modifiers y Layouts', [
      T('<p>En <b>Jetpack Compose</b> construyes interfaces declarativas mediante funciones anotadas con <code>@Composable</code>: describes cómo se ve la pantalla para un estado concreto en lugar de mutar vistas XML.</p><p>Los contenedores principales son <code>Column</code> (vertical), <code>Row</code> (horizontal), <code>Box</code> (superposición) y <code>LazyColumn</code> (listas largas recicladas). Recuerda que el <b>orden de los <code>Modifier</code> importa</b>.</p>'),
      C(S`
@Composable
fun TaskRow(title: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .clickable(onClick = onClick)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(text = title, style = MaterialTheme.typography.bodyLarge)
    }
}
`, 'TaskRow.kt'),
      Q(
        '¿Qué diferencia visual hay entre `Modifier.padding(16.dp).background(Color.Red)` y `Modifier.background(Color.Red).padding(16.dp)`?',
        [
          'En el primero, el fondo rojo solo pinta el interior dejando un margen transparente fuera; en el segundo, el fondo cubre también el padding',
          'Son visualmente idénticos porque `Modifier` se ordena al compilar',
          'El segundo no compila porque `background` siempre debe ir al final',
          'En el primero el texto desaparece detrás del fondo',
        ],
        0,
        'Cada `Modifier` envuelve al siguiente como capas: `padding` antes de `background` crea un margen externo sin fondo.',
      ),
      F('Configura una `LazyColumn` con claves estables para conservar identidad y animaciones.', S`
[[LazyColumn]] {
    [[items]](tasks, key = { it.id }) { task ->
        TaskRow(title = task.title, onClick = { onSelect(task.id) })
    }
}
`, ['Column', 'forEach', 'LazyRow']),
      TIP('Pasa siempre <code>key = { it.id }</code> en <code>LazyColumn</code> cuando los elementos puedan insertarse, borrarse o reordenarse: Compose reutilizará nodos correctamente sin perder scroll ni estado.'),
    ]),

    L('estado-recomposicion', 'Estado y recomposición', [
      T('<p>Compose vuelve a ejecutar (<b>recompone</b>) las funciones <code>@Composable</code> cuando cambian los datos que leen. Si usas una variable normal, se reinicia a su valor inicial en cada recomposición.</p><p>Por eso necesitas <code>remember</code> (para conservar el valor en memoria entre recomposiciones) y <code>mutableStateOf</code> (para avisar a Compose de que debe recomponer). Compruébalo en el simulador:</p>'),
      W('stateui'),
      C(S`
@Composable
fun CounterCard() {
    // rememberSaveable sobrevive además a rotaciones de pantalla
    var count by rememberSaveable { mutableIntStateOf(0) }
    val showReset by remember { derivedStateOf { count >= 5 } }

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text("Pulsaciones: $count")
        Button(onClick = { count++ }) { Text("+1") }
        if (showReset) {
            TextButton(onClick = { count = 0 }) { Text("Reiniciar") }
        }
    }
}
`, 'CounterCard.kt'),
      BUG(
        'Al pulsar el botón, el contador siempre vuelve a 0 en lugar de incrementarse. ¿Qué línea tiene el bug?',
        S`
@Composable
fun CounterButton() {
    var count by mutableIntStateOf(0)
    Button(onClick = { count++ }) {
        Text("Clicks: $count")
    }
}
`,
        3,
        'Falta `remember { mutableIntStateOf(0) }`. Sin `remember`, cada recomposición crea un estado nuevo en 0.',
      ),
      M('Relaciona cada herramienta de estado en Compose con su uso.', [
        ['`remember`', 'Conserva un valor entre recomposiciones mientras el Composable siga en pantalla'],
        ['`mutableStateOf`', 'Contenedor observable que dispara recomposiciones al cambiar'],
        ['`rememberSaveable`', 'Conserva el estado incluso tras rotaciones o recreación del proceso'],
        ['`derivedStateOf`', 'Calcula un estado derivado recomponiendo solo cuando cambia el resultado'],
      ]),
      Q(
        '¿Para qué sirve envolver una condición sobre `listState.firstVisibleItemIndex > 0` en `derivedStateOf`?',
        [
          'Para persistir el scroll en SQLite automáticamente',
          'Para guardar el índice al cerrar la app',
          'Para que el botón solo recomponga cuando el booleano pase de `false` a `true` (y no en cada píxel de scroll)',
          'Para forzar que toda la pantalla se recompona en cada frame',
        ],
        2,
        '`derivedStateOf` filtra cambios frecuentes del origen (`firstVisibleItemIndex`) y notifica únicamente cuando cambia el valor derivado.',
      ),
    ]),

    L('state-hoisting', 'State hoisting y componentes reutilizables', [
      T('<p>El patrón <b>state hoisting</b> consiste en subir el estado desde un Composable hijo hacia quien lo llama, reemplazándolo por dos parámetros: el valor actual (<code>value: T</code>) y un callback de evento (<code>onValueChange: (T) -&gt; Unit</code>).</p><p>Esto produce componentes <b>stateless</b>: fáciles de testear, previsualizar y reutilizar con estado local o con un <code>ViewModel</code>.</p>'),
      C(S`
@Composable
fun SearchField(
    query: String,
    onQueryChange: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    OutlinedTextField(
        value = query,
        onValueChange = onQueryChange,
        label = { Text("Buscar tarea") },
        singleLine = true,
        modifier = modifier.fillMaxWidth()
    )
}
`, 'SearchField.kt'),
      CMP(
        'Quieres usar `TaskFilterBar` tanto con estado local como conectado a un `ViewModel`. ¿Qué diseño es mejor?',
        S`
@Composable
fun TaskFilterBar() {
    var selected by remember { mutableStateOf("ALL") }
    Row { /* imposible leer o fijar selected desde fuera */ }
}
`,
        S`
@Composable
fun TaskFilterBar(
    selected: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    Row(modifier = modifier) { /* 100% controlable y testeable */ }
}
`,
        'b',
        'El state hoisting desacopla la UI de dónde se almacena el estado (puede venir de un `remember` o de un `ViewModel`).',
      ),
      O('Ordena las líneas de un componente `NameInput` aplicando state hoisting idiomático.', [
        '@Composable',
        'fun NameInput(',
        '    name: String,',
        '    onNameChange: (String) -> Unit,',
        '    modifier: Modifier = Modifier',
        ') {',
        '    TextField(value = name, onValueChange = onNameChange, modifier = modifier)',
        '}',
      ]),
      Q(
        'Según las guías oficiales de API en Compose, ¿cómo debe declararse `modifier` en un Composable reutilizable?',
        [
          'Sin valor por defecto y siempre como primer parámetro obligatorio',
          'Como primer parámetro opcional, con valor por defecto `Modifier`',
          'Guardado dentro de `remember` en el cuerpo',
          'Solo cuando el Composable contiene una `LazyColumn`',
        ],
        1,
        'Colocar `modifier: Modifier = Modifier` como primer parámetro opcional permite personalizar márgenes y tamaño desde fuera sin obligar a pasarlo.',
      ),
    ]),

    L('viewmodel-stateflow', 'ViewModel + StateFlow: flujo unidireccional', [
      T('<p>Cuando el estado pertenece a toda una pantalla o viene de repositorios, súbelo a un <code>ViewModel</code>. Este expone un <code>StateFlow&lt;UiState&gt;</code> y recibe eventos del usuario (<b>Unidirectional Data Flow</b>).</p><p>Separa una función <i>Route</i> (que conecta con el <code>ViewModel</code> vía <code>collectAsStateWithLifecycle()</code>) de una <i>Screen</i> pura sin dependencias de Android para previsualizarla y testearla fácilmente. Explora el diagrama:</p>'),
      A('compose-state-flow'),
      C(S`
data class TasksUiState(val items: List<String> = emptyList(), val isLoading: Boolean = false)

class TasksViewModel(private val repo: TaskRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(TasksUiState(isLoading = true))
    val uiState: StateFlow<TasksUiState> = _uiState.asStateFlow()

    fun onAddTask(title: String) {
        viewModelScope.launch {
            repo.add(title)
            _uiState.update { it.copy(items = it.items + title) }
        }
    }
}

@Composable
fun TasksRoute(viewModel: TasksViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    TasksScreen(state = state, onAddTask = viewModel::onAddTask)
}
`, 'TasksRoute.kt'),
      F('Observa el `StateFlow` respetando el ciclo de vida y actualiza el estado de forma atómica.', S`
val state by viewModel.uiState.[[collectAsStateWithLifecycle]]()

_uiState.[[update]] { current ->
    current.copy(isLoading = false)
}
`, ['collectAsState', 'emit', 'observeAsState']),
      Q(
        '¿Por qué es mejor usar `collectAsStateWithLifecycle()` en lugar de `collectAsState()` en Android?',
        [
          'Porque evita tener que crear un `ViewModel`',
          'Porque convierte automáticamente `Flow` en `LiveData`',
          'Porque cancela la recolección cuando la UI entra en `STOPPED` (background) y la reanuda al volver',
          'Porque ejecuta las coroutines en `Dispatchers.IO`',
        ],
        2,
        '`collectAsStateWithLifecycle()` respeta el `Lifecycle` de Android y evita mantener flujos activos consumiendo batería cuando la app no está visible.',
      ),
    ]),

    L('navigation-compose', 'Navigation Compose con rutas tipadas', [
      T('<p>En <b>Navigation Compose</b> (2.8+) las pantallas se definen mediante rutas tipadas con <code>@Serializable</code> en lugar de concatenar strings propensos a errores. Un <code>NavHost</code> conecta un <code>NavController</code> con cada destino <code>composable&lt;Ruta&gt;</code>.</p>'),
      C(S`
import kotlinx.serialization.Serializable

@Serializable data object TaskListRoute
@Serializable data class TaskDetailRoute(val taskId: String)

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    NavHost(navController = navController, startDestination = TaskListRoute) {
        composable<TaskListRoute> {
            TaskListRouteScreen(
                onOpenDetail = { id -> navController.navigate(TaskDetailRoute(taskId = id)) }
            )
        }
        composable<TaskDetailRoute> { entry ->
            val route = entry.toRoute<TaskDetailRoute>()
            TaskDetailScreen(taskId = route.taskId, onBack = { navController.popBackStack() })
        }
    }
}
`, 'AppNavHost.kt'),
      CMP(
        '¿Qué enfoque evita errores de parseo de argumentos al navegar entre pantallas en Compose?',
        S`
@Serializable data class DetailRoute(val taskId: String)
navController.navigate(DetailRoute(taskId))
`,
        S`
navController.navigate("detail/$taskId?tab=1")
`,
        'a',
        'Las rutas `@Serializable` validan tipos y nombres de argumentos en tiempo de compilación.',
      ),
      Q(
        '¿Por qué conviene pasar `onOpenDetail: (String) -> Unit` en vez de pasar el `NavController` completo a cada Composable hijo?',
        [
          'Porque `NavController` no compila dentro de `LazyColumn`',
          'Porque `NavController` no soporta más de 3 pantallas',
          'Porque mejora la velocidad de animación en 60 fps',
          'Porque desacopla los Composables de la librería de navegación, facilitando previews y tests',
        ],
        3,
        'Si un Composable solo recibe lambdas de navegación, puedes testearlo y previsualizarlo sin montar un `NavHostController`.',
      ),
      F('Declara una ruta serializable y recupera sus argumentos tipados.', S`
[[@Serializable]]
data class ProfileRoute(val userId: String)

val route = backStackEntry.[[toRoute]]<ProfileRoute>()
`, ['@Parcelize', 'arguments', '@Route']),
    ]),

    L('side-effects', 'Side effects: LaunchedEffect, DisposableEffect y más', [
      T('<p>Un Composable puede ejecutarse muchas veces, cancelarse a mitad o ejecutarse en paralelo. Por eso <b>nunca</b> dispares llamadas asíncronas ni registres listeners directamente en su cuerpo.</p><p>Compose provee manejadores de efectos ligados a su ciclo de vida: <code>LaunchedEffect</code>, <code>rememberCoroutineScope</code>, <code>DisposableEffect</code> y <code>SideEffect</code>.</p>'),
      C(S`
@Composable
fun SnackAndLifecycle(
    errorMessage: String?,
    snackbarHostState: SnackbarHostState,
    lifecycleOwner: LifecycleOwner = LocalLifecycleOwner.current
) {
    val scope = rememberCoroutineScope()

    // Se ejecuta cuando cambia errorMessage y se cancela si el Composable sale
    LaunchedEffect(errorMessage) {
        if (errorMessage != null) snackbarHostState.showSnackbar(errorMessage)
    }

    // Registra y limpia recursos al abandonar la composición
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, _ -> /* ... */ }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    Button(onClick = { scope.launch { snackbarHostState.showSnackbar("Guardado") } }) {
        Text("Avisar")
    }
}
`, 'Effects.kt'),
      M('Relaciona cada Effect handler con su caso de uso.', [
        ['`LaunchedEffect(key)`', 'Lanza trabajo `suspend` cuando entra en composición o cambia `key`'],
        ['`rememberCoroutineScope()`', 'Obtiene un scope para lanzar coroutines desde callbacks como `onClick`'],
        ['`DisposableEffect(key)`', 'Registra un listener o recurso y lo libera en `onDispose`'],
        ['`rememberUpdatedState`', 'Captura la última referencia de una lambda sin reiniciar el efecto'],
      ]),
      BUG(
        'Este Composable dispara una carga de red en cada recomposición. ¿Qué línea provoca el problema?',
        S`
@Composable
fun UserHeader(userId: String, viewModel: UserViewModel) {
    viewModel.loadUser(userId)
    val user by viewModel.user.collectAsStateWithLifecycle()
    Text(user.name)
}
`,
        3,
        'Llamar a `viewModel.loadUser(userId)` directo en el cuerpo lo ejecuta cada vez que Compose recompone. Debe ir dentro de `LaunchedEffect(userId)` o cargarse en el `ViewModel`.',
      ),
      Q(
        '¿Qué sucede si cambia el valor de `userId` pasado a `LaunchedEffect(userId) { ... }`?',
        [
          'Cancela la coroutine anterior y inicia una nueva con el nuevo `userId`',
          'Ignora el cambio hasta que toda la Activity se destruya',
          'Ejecuta ambas coroutines en paralelo sin cancelar la vieja',
          'Lanza una `IllegalStateException`',
        ],
        0,
        'Cuando cambia cualquiera de las claves de `LaunchedEffect`, Compose cancela la ejecución previa antes de lanzar la nueva.',
      ),
    ]),

    L('animaciones', 'Animaciones en Compose y física de resortes', [
      T('<p>Las animaciones en Compose también son declarativas: cambias el estado destino y Compose interpola suavemente con <code>animateDpAsState</code>, <code>animateColorAsState</code> o <code>AnimatedVisibility</code>.</p><p>Las especificaciones basadas en física (<code>spring</code>) conservan la velocidad natural si el usuario interrumpe la animación a mitad. Prueba cómo influyen rigidez y amortiguación en el laboratorio:</p>'),
      W('spring'),
      C(S`
@Composable
fun FavoriteHeart(isLiked: Boolean, onToggle: () -> Unit) {
    val scale by animateFloatAsState(
        targetValue = if (isLiked) 1.25f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessLow
        ),
        label = "heartScale"
    )

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        IconButton(onClick = onToggle, modifier = Modifier.scale(scale)) {
            Icon(Icons.Filled.Favorite, contentDescription = "Me gusta")
        }
        AnimatedVisibility(visible = isLiked) {
            Text("¡Añadido a favoritos!")
        }
    }
}
`, 'FavoriteHeart.kt'),
      Q(
        'Configuras un `spring` con `dampingRatio = Spring.DampingRatioNoBouncy` (`1.0f`). ¿Cómo se comporta?',
        [
          'Rebota indefinidamente sin detenerse',
          'Llega al valor final suavemente sin ningún rebote',
          'Salta instantáneamente sin animar',
          'Se detiene a la mitad del recorrido',
        ],
        1,
        'Un `dampingRatio` de `1.0f` es amortiguación crítica: alcanza el objetivo lo más rápido posible sin pasarse ni rebotar.',
      ),
      F('Anima un tamaño en `Dp` usando `animateDpAsState` y un resorte.', S`
val cardElevation by [[animateDpAsState]](
    targetValue = if (expanded) 12.dp else 2.dp,
    animationSpec = [[spring]](dampingRatio = Spring.DampingRatioLowBouncy),
    label = "elevation"
)
`, ['tween', 'rememberDpState', 'keyframes']),
    ]),
  ],
};

export default world;
