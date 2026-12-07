;; tape.wat — the market tape kernel.
;;
;; The spline is the game's central calculation: every projection asks the tape
;; for a height, many times per frame. This module mirrors terrain.js exactly:
;; Fritsch–Carlson tangents are computed in JavaScript and copied in; the kernel
;; only evaluates the cubic and the microstructure. sin is imported from the
;; host because WebAssembly has no trig instruction.
;;
;; Memory layout (f64 indices):
;;   0..       ys[]        (n)
;;   8192..    tangents[]  (n)
;;   16384..   noise[12]   {freq, phase, amp} each 3 f64

(module
  (import "env" "sin" (func $sin (param f64) (result f64)))
  (memory (export "memory") 4)

  (func $at (param $p f64) (param $n i32) (result f64)
    (local $x f64) (local $i i32) (local $t f64)
    (local $t2 f64) (local $t3 f64) (local $h00 f64) (local $h10 f64)
    (local $h01 f64) (local $h11 f64) (local $base f64) (local $wig f64)
    (local $k i32) (local $off i32) (local $freq f64) (local $phase f64) (local $amp f64)

    ;; x = clamp(p, 0, 1) * (n - 1)
    local.get $p
    f64.const 0
    f64.max
    f64.const 1
    f64.min
    local.get $n
    i32.const 1
    i32.sub
    f64.convert_i32_s
    f64.mul
    local.set $x

    local.get $x
    f64.floor
    i32.trunc_f64_s
    local.set $i
    local.get $i
    local.get $n
    i32.const 2
    i32.sub
    i32.gt_s
    if
      local.get $n
      i32.const 2
      i32.sub
      local.set $i
    end
    local.get $x
    local.get $i
    f64.convert_i32_s
    f64.sub
    local.set $t
    local.get $t
    local.get $t
    f64.mul
    local.set $t2
    local.get $t2
    local.get $t
    f64.mul
    local.set $t3

    ;; h00 = 2t^3 - 3t^2 + 1
    local.get $t3
    f64.const 2
    f64.mul
    local.get $t2
    f64.const 3
    f64.mul
    f64.sub
    f64.const 1
    f64.add
    local.set $h00
    ;; h10 = t^3 - 2t^2 + t
    local.get $t3
    local.get $t2
    f64.const 2
    f64.mul
    f64.sub
    local.get $t
    f64.add
    local.set $h10
    ;; h01 = -2t^3 + 3t^2
    local.get $t3
    f64.const -2
    f64.mul
    local.get $t2
    f64.const 3
    f64.mul
    f64.add
    local.set $h01
    ;; h11 = t^3 - t^2
    local.get $t3
    local.get $t2
    f64.sub
    local.set $h11

    local.get $h00
    local.get $i
    i32.const 8
    i32.mul
    f64.load
    f64.mul

    local.get $h10
    local.get $i
    i32.const 8
    i32.mul
    i32.const 65536
    i32.add
    f64.load
    f64.mul
    f64.add

    local.get $h01
    local.get $i
    i32.const 1
    i32.add
    i32.const 8
    i32.mul
    f64.load
    f64.mul
    f64.add

    local.get $h11
    local.get $i
    i32.const 1
    i32.add
    i32.const 8
    i32.mul
    i32.const 65536
    i32.add
    f64.load
    f64.mul
    f64.add
    local.set $base

    f64.const 0
    local.set $wig
    i32.const 0
    local.set $k
    block $done
      loop $loop
        local.get $k
        i32.const 12
        i32.ge_s
        br_if $done
        local.get $k
        i32.const 24
        i32.mul
        i32.const 131072
        i32.add
        local.set $off
        local.get $off
        f64.load
        local.set $freq
        local.get $off
        i32.const 8
        i32.add
        f64.load
        local.set $phase
        local.get $off
        i32.const 16
        i32.add
        f64.load
        local.set $amp
        local.get $wig
        local.get $x
        local.get $freq
        f64.mul
        local.get $phase
        f64.add
        call $sin
        local.get $amp
        f64.mul
        f64.add
        local.set $wig
        local.get $k
        i32.const 1
        i32.add
        local.set $k
        br $loop
      end
    end

    local.get $base
    local.get $wig
    f64.add
    f64.const 0
    f64.max
    f64.const 1
    f64.min
  )

  (export "tape_at" (func $at))

  (func (export "tape_samples") (param $count i32) (param $n i32) (param $out i32)
    (local $i i32) (local $p f64) (local $v f64)
    block $done
      loop $loop
        local.get $i
        local.get $count
        i32.gt_s
        br_if $done
        local.get $i
        f64.convert_i32_s
        local.get $count
        f64.convert_i32_s
        f64.div
        local.set $p
        local.get $p
        local.get $n
        call $at
        local.set $v
        local.get $out
        local.get $i
        i32.const 8
        i32.mul
        i32.add
        local.get $v
        f64.store
        local.get $i
        i32.const 1
        i32.add
        local.set $i
        br $loop
      end
    end
  )

  (func (export "version") (result i32)
    i32.const 1
  )
)
