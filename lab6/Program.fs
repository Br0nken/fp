open System

let add (x: float) (y: float) = x + y
let subtract (x: float) (y: float) = x - y
let multiply (x: float) (y: float) = x * y

let divide (x: float) (y: float) =
    if y = 0.0 then failwith "Ошибка: деление на ноль"
    else x / y

let power (x: float) (y: float) = Math.Pow(x, y)

let sqrt (x: float) =
    if x < 0.0 then failwith "Ошибка: квадратный корень из отрицательного числа"
    else Math.Sqrt(x)

let sin (x: float) = Math.Sin(x)
let cos (x: float) = Math.Cos(x)

let tan (x: float) =
    let cosVal = Math.Cos(x)
    if abs cosVal < 0.0001 then failwith "Ошибка: тангенс не определён"
    else Math.Tan(x)

let curryBinary (f: float -> float -> float) (a: float) (b: float) = f a b

let withLoggingUnary (f: float -> float) (name: string) =
    fun (input: float) ->
        printfn "[LOG] Вызов функции: %s" name
        printfn "[LOG] Входное значение: %f" input
        let result = f input
        printfn "[LOG] Результат: %f" result
        result

let withLoggingBinary (f: float -> float -> float) (name: string) =
    fun (a: float) (b: float) ->
        printfn "[LOG] Вызов функции: %s" name
        printfn "[LOG] Аргументы: %f и %f" a b
        let result = f a b
        printfn "[LOG] Результат: %f" result
        result

let compose (f: float -> float) (g: float -> float) (x: float) = f (g x)

let add5 = add 5.0
let double = multiply 2.0

let square x = multiply x x
let squareThenSqrt = compose sqrt square

let rec getNumber (prompt: string) : float =
    printf "%s" prompt
    let input = Console.ReadLine()
    match Double.TryParse(input) with
    | true, num -> num
    | false, _ ->
        printfn "Ошибка: введите корректное число"
        getNumber prompt

let rec getTwoNumbers () : float * float =
    let a = getNumber "Введите первое число: "
    let b = getNumber "Введите второе число: "
    a, b

let getOneNumber () : float =
    getNumber "Введите число: "

let showMenu () =
    printfn "\n=== КАЛЬКУЛЯТОР ==="
    printfn "1. Сложение (+)"
    printfn "2. Вычитание (-)"
    printfn "3. Умножение (*)"
    printfn "4. Деление (/)"
    printfn "5. Возведение в степень (^)"
    printfn "6. Квадратный корень (√)"
    printfn "7. Синус (sin)"
    printfn "8. Косинус (cos)"
    printfn "9. Тангенс (tan)"
    printfn "0. Выход"
    printf "Выберите операцию: "

let rec mainLoop () =
    showMenu ()
    match Console.ReadLine() with
    | "1" ->
        let a, b = getTwoNumbers ()
        let loggedAdd = withLoggingBinary add "Сложение"
        let result = loggedAdd a b
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "2" ->
        let a, b = getTwoNumbers ()
        let loggedSubtract = withLoggingBinary subtract "Вычитание"
        let result = loggedSubtract a b
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "3" ->
        let a, b = getTwoNumbers ()
        let loggedMultiply = withLoggingBinary multiply "Умножение"
        let result = loggedMultiply a b
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "4" ->
        try
            let a, b = getTwoNumbers ()
            let loggedDivide = withLoggingBinary divide "Деление"
            let result = loggedDivide a b
            printfn "\nРезультат: %f" result
        with ex -> printfn "Ошибка: %s" ex.Message
        mainLoop ()
    | "5" ->
        let a, b = getTwoNumbers ()
        let loggedPower = withLoggingBinary power "Возведение в степень"
        let result = loggedPower a b
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "6" ->
        try
            let a = getOneNumber ()
            let loggedSqrt = withLoggingUnary sqrt "Квадратный корень"
            let result = loggedSqrt a
            printfn "\nРезультат: %f" result
        with ex -> printfn "Ошибка: %s" ex.Message
        mainLoop ()
    | "7" ->
        let a = getOneNumber ()
        let loggedSin = withLoggingUnary sin "Синус"
        let result = loggedSin a
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "8" ->
        let a = getOneNumber ()
        let loggedCos = withLoggingUnary cos "Косинус"
        let result = loggedCos a
        printfn "\nРезультат: %f" result
        mainLoop ()
    | "9" ->
        try
            let a = getOneNumber ()
            let loggedTan = withLoggingUnary tan "Тангенс"
            let result = loggedTan a
            printfn "\nРезультат: %f" result
        with ex -> printfn "Ошибка: %s" ex.Message
        mainLoop ()
    | "0" ->
        printfn "До свидания!"
    | _ ->
        printfn "Неверный выбор. Попробуйте снова."
        mainLoop ()

[<EntryPoint>]
let main argv =
    Console.OutputEncoding <- System.Text.Encoding.UTF8
    
    printfn "========================================"
    printfn "   ФУНКЦИОНАЛЬНЫЙ КАЛЬКУЛЯТОР НА F#   "
    printfn "========================================"
    
    printfn "\nДемонстрация каррирования:"
    printfn "add5 10 = %.2f" (add5 10.0)
    printfn "double 7 = %.2f" (double 7.0)
    
    printfn "\nДемонстрация композиции функций:"
    printfn "squareThenSqrt 16 = %.2f" (squareThenSqrt 16.0)
    
    printfn "\nДемонстрация чистых функций:"
    let x = 10.0
    let y = 5.0
    printfn "Исходные значения: x = %.2f, y = %.2f" x y
    printfn "add x y = %.2f" (add x y)
    printfn "Исходные значения не изменились: x = %.2f, y = %.2f" x y
    
    mainLoop ()
    0