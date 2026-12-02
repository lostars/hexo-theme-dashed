// https://hexo.io/api/injector
// email confusing
hexo.extend.injector.register('body_end', '<script>document.addEventListener(\'DOMContentLoaded\', function() {\n' +
    '    const emailUser = document.getElementById(\'emailUser\');\n' +
    '    const emailDomain = document.getElementById(\'emailDomain\');\n' +
    '    if (emailUser && emailDomain) {\n' +
    '        const user = emailUser.getAttribute(\'value\');\n' +
    '        const domain = emailDomain.getAttribute(\'value\');\n' +
    '        const email = atob(user) + "@" + atob(domain)\n' +
    '        const mailtoLink = document.getElementById(\'emailLink\');\n' +
    '        mailtoLink.href = \'mailto:\' + email;\n' +
    '    }\n' +
    '});</script>', 'default');

const cheerio = require('cheerio');
const referenceStylesheet = '<link rel="stylesheet" type="text/css" href="https://cdn.jsdelivr.net/hint.css/2.4.1/hint.min.css">';

function hasUnusedReferenceStylesheet(content) {
    return content.startsWith(referenceStylesheet) && !content.includes('<span class="hint--top ');
}

function needsContentRefresh({ content }) {
    if (!content) return false;
    return hasUnusedReferenceStylesheet(content) ||
        (content.startsWith('<html><head>') && (content.includes(referenceStylesheet) || content.includes('lozad')));
}

// Hexo only rerenders posts and pages whose cached content is missing.
hexo.extend.filter.register('before_generate', function() {
    const stale = ['Post', 'Page'].flatMap(name => this.model(name).toArray().filter(needsContentRefresh));
    return Promise.all(stale.map(post => post.update({ $unset: { content: true } })));
}, 5);

hexo.extend.filter.register('after_post_render', function(data) {
    // hexo-reference prepends this link even when it generated no tooltip.
    if (hasUnusedReferenceStylesheet(data.content)) {
        data.content = data.content.slice(referenceStylesheet.length);
    }
    if (!/<img(?=[\s/>])/i.test(data.content)) return data;

    const $ = cheerio.load(data.content, null, false);
    $('img').each(function() {
        const img = $(this);
        const src = img.attr('src')?.trim();
        const srcset = img.attr('srcset')?.trim();
        if (img.attr('loading') === undefined && (srcset || (src && !/^data:/i.test(src)))) {
            img.attr('loading', 'lazy');
        }
    });

    data.content = $.html();
    return data;
}, 20);