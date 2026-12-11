# Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
function shell_sort!(a::Vector{Int64})
    n = length(a)
    h = 1
    while h < n ÷ 3
        h = 3h + 1
    end
    while h >= 1
        for i in h+1:n
            key = a[i]
            j = i
            while j > h && a[j-h] > key
                a[j] = a[j-h]
                j -= h
            end
            a[j] = key
        end
        h ÷= 3
    end
    return a
end
