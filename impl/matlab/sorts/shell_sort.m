function a = shell_sort(a)
%SHELL_SORT Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
n = numel(a);
h = 1;
while h < floor(n / 3)
    h = 3 * h + 1;
end
while h >= 1
    for i = h+1:n
        key = a(i);
        j = i;
        while j > h && a(j-h) > key
            a(j) = a(j-h);
            j = j - h;
        end
        a(j) = key;
    end
    h = floor(h / 3);
end
end
