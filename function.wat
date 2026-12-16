(module
  (func (export "square") (param i32) (result i32)
    local.get 0
    local.get 0
    i32.mul)
  (func (export "factorial") (param $n i32) (result i32)
    (local $r i32)
    i32.const 1
    local.set $r
    block $done
      loop $loop
        local.get $n
        i32.const 1
        i32.le_s
        br_if $done
        local.get $r
        local.get $n
        i32.mul
        local.set $r
        local.get $n
        i32.const 1
        i32.sub
        local.set $n
        br $loop
      end
    end
    local.get $r))
