# Reverses a[1..k] (inclusive), the only way pancake sort changes the array.
function pancake_flip!(a::Vector{Int64}, k::Int)
    i, j = 1, k
    while i < j
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1
    end
    return a
end

# Pancake sort: flip the largest unsorted value to the top, then down into place.
function pancake_sort!(a::Vector{Int64})
    for size in length(a):-1:2
        m = 1
        for i in 2:size
            if a[i] > a[m]
                m = i
            end
        end
        if m != size
            if m != 1
                pancake_flip!(a, m)
            end
            pancake_flip!(a, size)
        end
    end
    return a
end
